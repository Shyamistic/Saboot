import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { novaInput, passage, readPolicy, releaseAnswer } from "./grounding.mjs";
import qa from "./answers.js";

const port = Number(process.env.PORT || 4173);
const region = process.env.AWS_REGION || "ap-south-1";
const model = process.env.BEDROCK_MODEL_ID || "apac.amazon.nova-lite-v1:0";
const pages = await readPolicy();
const client = new BedrockRuntimeClient({region, maxAttempts:2});
const files = new Set(["index.html","app.js","style.css","policy.js","answers.js","ask.js",
  "assets/events.png","assets/saboot.svg","assets/dm-sans.woff2","assets/smart-shield-plus.pdf","assets/prospectus.pdf"]);
const mime = {html:"text/html",js:"text/javascript",css:"text/css",png:"image/png",woff2:"font/woff2",pdf:"application/pdf",svg:"image/svg+xml"};
const allowed = new Set(["localhost:"+port, "127.0.0.1:"+port]);
let requests = [];
let pending = 0;

function json(res,status,data) {
  res.writeHead(status,{"Content-Type":"application/json; charset=utf-8"});
  res.end(JSON.stringify(data));
}

async function ask(req,res) {
  if (!req.headers["content-type"]?.startsWith("application/json") ||
      req.headers.origin && req.headers.origin !== "http://"+req.headers.host) {
    return json(res,403,{error:"Unsupported origin or format"});
  }
  let body="";
  req.setEncoding("utf8");
  for await (const part of req) {
    body+=part;
    if (body.length>4096) return json(res,413,{error:"Request too large"});
  }
  let data;
  try { data=JSON.parse(body); } catch { return json(res,400,{error:"Invalid JSON"}); }
  const q=typeof data?.question==="string" ? data.question.trim() : "";
  if (!q || q.length>450 || !["auto",...qa.languages].includes(data.language)) {
    return json(res,400,{error:"Check the language and question length"});
  }
  if (/[\w.+-]+@[\w.-]+|\d(?:[ -]?\d){9,}|\b[A-Z]{5}\d{4}[A-Z]\b/i.test(q)) {
    return json(res,422,{error:"Remove contact details, ID numbers and policy numbers first."});
  }
  if (qa.candidates(q).length!==1) return json(res,200,{...qa.render(q,data.language),source:"local"});
  requests=requests.filter(time=>time>Date.now()-60000);
  if (requests.length>=20 || pending>=3) return json(res,429,{error:"Too many questions. Try again shortly."});
  requests.push(Date.now());
  pending++;
  const controller = new AbortController();
  const timeout=setTimeout(()=>controller.abort(),15000);
  res.on("close",()=>controller.abort());
  try {
    const response=await client.send(new ConverseCommand(novaInput(q,pages,model)),{abortSignal:controller.signal});
    const answer = releaseAnswer(q,data.language,response);
    if (answer.status === "supported") answer.excerpt = passage(pages,answer.id);
    json(res,200,answer);
  } catch (error) {
    console.warn("Nova unavailable:",error.name);
    json(res,503,{error:"Nova is unavailable. Check AWS credentials, model access and network."});
  } finally {
    clearTimeout(timeout);
    pending--;
  }
}

createServer(async (req,res)=>{
  res.setHeader("Cache-Control","no-store");
  res.setHeader("X-Content-Type-Options","nosniff");
  res.setHeader("Referrer-Policy","no-referrer");
  res.setHeader("Content-Security-Policy","default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'");
  if (!allowed.has(req.headers.host)) return json(res,403,{error:"Local access only"});
  try {
    const path=req.url.split("?")[0];
    if (req.method==="POST" && path==="/api/ask") return await ask(req,res);
    if (req.method!=="GET") return json(res,405,{error:"Method not allowed"});
    if (path==="/api/status") return json(res,200,{region,model,uin:"111N150V01"});
    const file=path==="/"?"index.html":path.slice(1);
    if (!files.has(file)) return json(res,404,{error:"Unknown path"});
    const contents=await readFile(new URL(file,import.meta.url));
    res.writeHead(200,{"Content-Type":mime[file.split(".").pop()]});
    res.end(contents);
  } catch {
    if (!res.headersSent) json(res,500,{error:"Could not process the request"});
    else res.end();
  }
}).listen(port,"127.0.0.1",()=>console.log("Saboot 1.0 · http://127.0.0.1:"+port+" · "+model+" · "+region));
