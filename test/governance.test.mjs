import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, existsSync } from "node:fs";
import qa from "../answers.js";
import { readPolicy, releaseAnswer } from "../grounding.mjs";

const response = value => ({
  stopReason:"end_turn",
  output:{message:{content:[{text:JSON.stringify(value && typeof value==="object" ? {uin:qa.original,...value} : value)}]}}
});

test("policy mappings refer to pinned pages and fail closed on substitution", async()=>{
  const pages=await readPolicy();
  for(const item of Object.values(qa.topics)) {
    assert.ok(pages[item.page]);
    assert.equal(item.copy.length,3);
  }
  await assert.rejects(readPolicy(new URL("../assets/prospectus.pdf",import.meta.url)),/mismatch/);
});

test("a page, topic, completion or schema mismatch withholds the answer",()=>{
  const q="How long is monthly grace?";
  const correct={topic:"grace",page:28};
  for(const invalid of [
    response({...correct,page:9}), response({topic:"rider",page:28}), response({...correct,text:"Unsafe"}),
    response(null), { ...response(correct),stopReason:"max_tokens" },{},response("invalid")
  ]) {
    assert.equal(releaseAnswer(q,"auto",invalid).status,"refer");
  }
});

test("one unambiguous request interval can seed the simulator in any language",()=>{
  for (const q of ["7 months after marriage", "शादी के ७ महीने बाद", "shaadi ke 7 mahine baad"]) {
    const answer=qa.render(q,"auto");
    assert.deepEqual(answer.inputs,{months:7});
    assert.match(answer.text,/outside|बाहर|bahar/);
  }
  assert.equal(qa.render("Marriage 6 months or 7 months later?", "en").inputs,undefined);
});

test("payment mode determines the status and ambiguous modes stay general",()=>{
  assert.match(qa.render("monthly premium 20 days overdue","en").text,/expired/);
  assert.match(qa.render("half-yearly premium 20 days overdue","en").text,/inside/);
  assert.match(qa.render("monthly premium 15 days overdue","en").text,/boundary/);
  assert.equal(qa.render("monthly or yearly premium 20 days overdue","en").inputs,undefined);
});

test("reply language overrides retain the same evidence",()=>{
  const result=releaseAnswer("Can I borrow against this policy?","hi",response({topic:"loan",page:30}));
  assert.equal(result.page,30);
  assert.match(result.text,/ऋण/);
});

for (const lang of qa.languages) {
  const file=new URL("./"+lang+".jsonl",import.meta.url);
  if(!existsSync(file)) continue;
  const questions=readFileSync(file,"utf8").trim().split("\n").map(line=>JSON.parse(line));
  test(lang+" · "+questions.length+" question and clause checks",()=>{
    assert.equal(new Set(questions.map(item=>item.question)).size,questions.length);
    for(const {question,topic,page} of questions) {
      const local=qa.render(question,"auto");
      assert.equal(local.lang,lang,question);
      assert.equal(local.id||"refer",topic,question);
      assert.equal(local.page||0,page,question);
      const model=releaseAnswer(question,"auto",response({topic,page}));
      assert.equal(model.text,local.text,question);
      assert.equal(model.status,local.status,question);
      const wrong=releaseAnswer(question,"auto",response({topic,page:page+1}));
      assert.equal(wrong.status,"refer",question);
    }
  });
}
