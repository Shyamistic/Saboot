import {chromium} from "playwright-core";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const browser=await chromium.launch({channel:"chrome"});
try{
  const p=await browser.newPage({viewport:{width:1360,height:910}});
  await p.goto(process.argv[2]);
  const ask=async q=>{
    await p.fill("#question",q);
    await p.click("#send");
    await p.waitForSelector("#send:enabled");
    return p.locator("#exchange").innerText();
  };
  const q="Compare all four on charges for a duplicate physical copy.";
  const response=p.waitForResponse(r=>r.url().endsWith("/api/ask"));
  const a=await ask(q);
  assert.equal(await p.locator(".passage blockquote").count(),4,a);
  const r=await (await response).json();
  for(const width of [360,320,1280]){
    await p.setViewportSize({width,height:840});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  const event=p.waitForEvent("download");
  await p.click('[data-action="saveWording"]');
  const report=await readFile(await (await event).path(),"utf8");
  assert.ok(report.includes("111N128V02")&&report.includes("#page=25")&&!report.includes(q));
  await p.check("#wording");
  const text=await ask("What is an endorsement?");
  assert.match(text,/§ 16/);
  await p.click('[data-action="proofAnswer"]');
  assert.match(await p.innerText("#proof"),/Policy wording · § 16/);
  await p.keyboard.press("Escape");
  r.cells[0].excerpt=r.cells[1].excerpt;
  await p.route("**/api/ask",route=>route.fulfill({json:r}));
  assert.match(await ask(q),/failed the local policy check/);
  assert.equal(await p.locator(".passage").count(),0);
  console.log("Full wording, four versions, proof, mobile layout, download and forged passage rejection passed.");
}finally{await browser.close();}
