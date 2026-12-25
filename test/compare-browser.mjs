import {chromium} from "playwright-core";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
const url=process.argv[2]||pathToFileURL(resolve("index.html")).href;
const browser=await chromium.launch({channel:"chrome"});
try {
  const p=await browser.newPage({viewport:{width:1366,height:920}});
  p.setDefaultTimeout(23000);
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  const view=sel=>p.locator(sel);
  const action=name=>view('[data-action="'+name+'"]:visible').click();
  const ask=async question=>{
    await p.fill("#question",question);
    await p.click("#send");
    await p.waitForSelector("#send:enabled");
  };
  const width=async w=>{
    await p.setViewportSize({width:w,height:850});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&
      [...document.querySelectorAll("dialog[open]")].every(el=>el.scrollWidth<=el.clientWidth+1)),w+"px overflow");
  };
  await p.goto(url);
  await p.waitForSelector("#send:enabled");
  await action("comparePlans");
  assert.equal(await view("#study-results .policy-cell").count(),8);
  for(const w of [1024,390,320,1366]) await width(w);
  await p.click('[value="111N150V01"] + span');
  await p.click('[value="111N128V02"] + span');
  await p.click('[value="surrender"] + span');
  await p.selectOption("#study-lang","hi");
  assert.equal(await view("#study-results .policy-cell").count(),6);
  assert.match(await view("#study-results").innerText(),/परिपक्वता/);
  await p.selectOption("#study-lang","en");
  const q="How does a missed payment affect grace and revival?";
  await p.fill("#study-q",q);
  await p.click("#study-ask");
  await p.waitForSelector("#send:enabled");
  const cells=view("#exchange .policy-cell");
  assert.equal(await cells.count(),4,await view("#exchange").innerText());
  assert.match(await view("#exchange").innerText(),/Smart Platina Plus/);
  assert.doesNotMatch(await view("#exchange").innerText(),/Smart Shield Plus/);
  await cells.first().locator("summary").click();
  const href=await cells.first().locator("blockquote a").first().getAttribute("href");
  assert.match(href,/smart-platina-plus\.pdf#page=26$/);
  if(url.startsWith("http")) assert.match(await view("#exchange").innerText(),/Nova topic check/);
  for(const w of [390,320,1366]) await width(w);
  const download=p.waitForEvent("download");
  await action("saveReport");
  const file=await download;
  const report=await readFile(await file.path(),"utf8");
  assert.match(report,/111N133V06/);
  assert.match(report,/111N140V02/);
  assert.match(report,/#page=26/);
  assert.ok(!report.includes(q)&&!report.includes("<script"));
  await action("restart");
  const numeric="Compare Smart Platina Plus vs Smart Swadhan Supreme at maturity for ₹5 lakh in total eligible premiums.";
  await ask(numeric);
  assert.equal(await cells.count(),2,await view("#exchange").innerText());
  assert.match(await cells.first().innerText(),/₹5.5 lakh/);
  await ask("Compare all four plans on waiting period and maturity.");
  assert.equal(await view("#exchange .gap").count(),3,await view("#exchange").innerText());
  if(url.startsWith("http")){
    const {default:x}=await import("../explore.js");
    const {default:quotes}=await import("../quotes.js");
    const forged=x.build(numeric,"auto",x.plan(numeric,x.all[0]),(u,id)=>quotes[u][id]);
    forged.rows[0].cells[0].excerpt=quotes["111N140V02"].maturity;
    await p.route("**/api/ask",r=>r.fulfill({json:{...forged,source:"nova"}}));
    await ask(numeric);
    assert.match(await view("#exchange").innerText(),/failed the local policy check/);
    assert.equal(await view('[data-action="saveReport"]').count(),0);
  }
  assert.deepEqual(errors,[]);
  console.log("Comparison controls, Hindi, PDF links, report download, amount, missing coverage and responsive UI passed.");
} finally {await browser.close();}
