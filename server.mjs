import { createServer } from "node:http";
import { readLibrary } from "./grounding.mjs";
import { service } from "./service.mjs";

const port = Number(process.env.PORT || 4173);
const allowed = new Set(["localhost:"+port, "127.0.0.1:"+port]);
let requests = [];
let pending = 0;
const handle=service(await readLibrary(),()=>{
  requests=requests.filter(time=>time>Date.now()-60000);
  if (requests.length>=20 || pending>3) return false;
  requests.push(Date.now());
  return true;
});

createServer(async (req,res)=>{
  if (!allowed.has(req.headers.host)) return res.writeHead(403).end();
  pending++;
  try {
    const chunks=[];
    let length=0;
    for await (const chunk of req) {
      if ((length+=chunk.length)>4096) return res.writeHead(413).end();
      chunks.push(chunk);
    }
    const result=await handle({method:req.method,path:req.url.split("?")[0],headers:req.headers,
      body:Buffer.concat(chunks).toString("utf8"),origin:"http://"+req.headers.host});
    res.writeHead(result.statusCode,result.headers);
    res.end(result.body,result.isBase64Encoded?"base64":"utf8");
  } catch {
    res.writeHead(500).end();
  } finally { pending--; }
}).listen(port,"127.0.0.1",()=>console.log("Saboot 1.2 · http://127.0.0.1:"+port));
