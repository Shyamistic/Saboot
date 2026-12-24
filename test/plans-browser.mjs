import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const url=process.argv[2] || pathToFileURL(resolve("index.html")).href;
const browser=await chromium.launch({channel:"chrome"});
try {
  const p=await browser.newPage({viewport:{width:1366,height:900}});
  const errors=[];
  p.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
  p.setDefaultTimeout(22000);
  const body=async text=>assert.ok((await p.locator("body").innerText()).includes(text),text);
  const act=name=>p.locator('[data-action="'+name+'"]:visible').click();
  const nav=name=>p.locator('nav a[href="#'+name+'"]').click();
  const choose=async uin=>{
    await Promise.all([p.waitForURL(u=>u.searchParams.get("uin")===uin),p.selectOption("#product",uin)]);
    await p.waitForSelector("#send:enabled",{state:"attached"});
    await body(uin);
  };
  const ask=async text=>{
    await p.fill("#question",text);
    await p.click("#send");
    await p.waitForSelector(".reply");
  };
  const event=name=>p.click('[data-event="'+name+'"]');
  const checkWidth=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"overflow");
  await p.goto(url);
  await act("comparePlans");
  await body("110%");await body("100%");await body("Saral Jeevan Bima");
  await act("close");
  for(const [uin,name,value] of [["111N133V06","Smart Platina Plus","₹5.5 lakh"],["111N140V02","Smart Swadhan Supreme","₹5 lakh"]]) {
    await choose(uin);
    await body(name);
    await ask("Smart Shield Plus ka maturity benefit kya hai?");
    await body("Answer withheld");
    assert.equal(await p.locator('[data-action="proofAnswer"]').count(),0);
    await ask("Maturity par kitna paisa milega?");
    await body("Clause matched");
    if(url.startsWith("http")) await body("Amazon Nova + policy rules");
    await act("proofAnswer");await body(name);
    assert.ok((await p.locator("#proof").innerText()).includes(uin));
    await act("close");
    await act("tryEvent");
    await p.waitForSelector("#simulator:visible");await body(value);
    await p.fill("#basis","10");
    await body(uin==="111N133V06"?"₹11 lakh":"₹10 lakh");
    await event("loan");await body("₹5 lakh");
    await act("review");
    await p.fill("#draft","Saral Jeevan Bima provides a loan.");
    await body("different or ambiguous plan");await body("Sharing blocked");
    await act("correct");await body("Wording matches");
    await nav("simulator");await event("premium");await body("Paid-up");
    await p.selectOption("[name=year]","partial");await body("Lapsed");
    await p.selectOption("[name=frequency]","yearly");await body("In force");
    await nav("cards");
    assert.equal(await p.locator("[data-open]").count(),1);
    await p.click("[data-open]");
    assert.ok((await p.locator("#proof").innerText()).includes(uin));
    await act("close");
    await nav("ask");await p.setViewportSize({width:390,height:844});await checkWidth();
  }
  await choose("111N128V02");
  await nav("cards");await body("No saved cards");
  await nav("ask");
  await ask("प्रतीक्षा अवधि कितनी है?");
  await body("45");await act("tryEvent");
  await p.waitForSelector("#simulator:visible");await body("Premium basis");
  await p.fill("#days","45");await body("Check cutoff");
  await p.fill("#days","46");await body("Death cover");
  await p.fill("#days","20");await p.selectOption("[name=cause]","accident");await body("Death cover");
  await event("premium");await body("Lapsed");
  await p.setViewportSize({width:320,height:844});await checkWidth();
  await nav("ask");await choose("111N150V01");await body("Smart Shield Plus");
  await nav("cards");await body("No saved cards");
  if(url.startsWith("http")) {
    await nav("ask");
    const {default:qa}=await import("../answers.js");
    const q="Is there a maturity benefit?";
    const valid=qa.render(q,"auto",undefined,qa.original);
    await p.route("**/api/ask",route=>route.fulfill({json:{...valid,source:"nova",excerpt:"110% of Total Premiums Paid"}}));
    await p.fill("#question",q);await p.click("#send");
    await p.waitForSelector('[role="alert"]');
    await body("failed the local policy check");
    assert.equal(await p.locator('[data-action="proofAnswer"]').count(),0);
    await nav("cards");
  }
  await choose("111N133V06");await p.click("[data-open]");
  assert.ok((await p.locator("#proof").innerText()).includes("111N133V06"));
  assert.deepEqual(errors,[]);
  console.log("Passed plan switching, maturity math, loan, waiting period, lapse, paid-up, governance and card isolation.");
} finally {await browser.close();}
