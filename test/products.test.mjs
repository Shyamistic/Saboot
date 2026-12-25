import test from "node:test";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
import {readFileSync} from "node:fs";
import qa from "../answers.js";
import {novaInput,passage,readLibrary,readPolicy,releaseAnswer} from "../grounding.mjs";
import {service} from "../service.mjs";

const library=await readLibrary();
const plans=Object.values(qa.products);
const model=text=>({stopReason:"end_turn",output:{message:{content:[{text}]}}});
const ask=(question,uin)=>({method:"POST",path:"/api/ask",body:JSON.stringify({question,language:"auto",uin}),headers:{"content-type":"application/json"}});
const examples={
  loan:["Can I get a policy loan?","क्या पॉलिसी पर लोन मिल सकता है?","Policy loan milta hai kya?"],
  maturity:["Is there a maturity benefit?","मैच्योरिटी पर क्या मिलेगा?","Maturity par kitna paisa milega?"],
  grace:["Monthly premium 20 days late","मासिक किस्त २० दिन से बकाया है","Monthly premium 20 din overdue hai"],
  revival:["Can I revive my policy?","पॉलिसी दोबारा चालू कैसे करूँ?","Policy revive kaise karu?"],
  rider:["Can I add a rider?","क्या राइडर जोड़ सकते हैं?","Rider add kar sakta hoon?"],
  income:["How does Guaranteed Income work?","गारंटीड इनकम कैसे मिलती है?","Life Income kab rukti hai?"],
  waiting:["How long is the waiting period?","प्रतीक्षा अवधि कितनी है?","Waiting period kitna hai?"],
  copy:["How do I get a hard copy?","हार्ड कॉपी कैसे मिलेगी?","Hard copy kaise milegi?"]
};

test("all 79 topic mappings are present in the correct pinned document",async()=>{
  let n=0;
  for(const {uin} of plans) {
    for(const [key,t] of Object.entries(qa.catalogue(uin))) {
      const excerpt=passage(library[uin],key,uin);
      assert.ok(excerpt.length>20);
      assert.equal(t.copy.length,3);
      for(const [page,from] of t.parts||[]) assert.ok(library[uin][page].includes(from));
      n++;
    }
    const foreign=plans.find(p=>p.uin!==uin);
    assert.throws(()=>passage(library[foreign.uin],"loan",uin));
    await assert.rejects(readPolicy(new URL("../"+foreign.pdf,import.meta.url),undefined,uin),/mismatch/);
    await assert.rejects(readPolicy(undefined,library[foreign.uin],uin));
  }
  assert.equal(n,79);
  const swapped={...library["111N133V06"]};
  swapped[25]=swapped[25].replace("110% of the Total Premiums Paid","100% of the Total Premiums Paid");
  await assert.rejects(readPolicy(undefined,swapped,"111N133V06"),/excerpt mismatch/);
  assert.match(passage(library["111N133V06"],"maturity","111N133V06"),/110%/);
  assert.match(passage(library["111N140V02"],"maturity","111N140V02"),/100%/);
  assert.match(passage(library["111N128V02"],"waiting","111N128V02"),/45 days/);
});

for(const p of plans) test(p.label+" · trilingual answers, source isolation and a forged matching page",async()=>{
  for(const [topic,t] of Object.entries(qa.catalogue(p.uin))) {
    if(!examples[topic]) continue;
    for(const [i,q] of examples[topic].entries()){
      const correct={uin:p.uin,topic,page:t.page};
      const prompt=novaInput(q,library,"model",p.uin).system[0].text;
      assert.ok(prompt.includes(p.uin));
      for(const other of plans.filter(item=>item!==p)) {
        assert.ok(!prompt.includes(other.uin));
        const forged=model(JSON.stringify({...correct,uin:other.uin}));
        assert.equal(releaseAnswer(q,"auto",forged,p.uin).status,"refer");
      }
      const response=releaseAnswer(q,"auto",model(JSON.stringify(correct)),p.uin);
      assert.equal(response.id,topic,q);
      assert.equal(response.lang,qa.languages[i],q);
      assert.ok(response.text.includes(t.copy[i]),q);
      assert.equal(response.uin,p.uin);
    }
  }
});

test("API refuses missing, unknown and conflicting versions without model calls",async()=>{
  let calls=0;
  const serve=service(library,()=>{calls++;return false},{});
  for(const invalid of [undefined,null,42,"111N133V05","constructor","__proto__",["111N133V06"]])
    assert.equal((await serve(ask("Policy loan?",invalid))).statusCode,400);
  for(const p of plans) {
    for(const foreign of plans.filter(o=>o!==p)) {
      for(const q of [foreign.label+" policy loan?",foreign.uin+" loan milega kya?",p.label+" and "+foreign.label+" maturity?"]) {
        const result=JSON.parse((await serve(ask(q,p.uin))).body);
        assert.equal(result.status,"refer",q);
        assert.equal(result.page,undefined);
      }
    }
    assert.equal(qa.render(p.label+" maturity?","auto",undefined,p.uin).id,"maturity");
    assert.equal(qa.render(p.uin+" loan?","auto",undefined,p.uin).id,"loan");
  }
  for(const q of ["सरल जीवन बीमा में लोन है?", "स्मार्ट प्लेटिना प्लस का लोन?", "स्वधन सुप्रीम का लोन?", "111 N 133 V 06 loan?", "111N150V010 loan?"])
    assert.equal(qa.render(q,"auto").status,"refer",q);
  assert.equal(calls,0);
});

test("a single JSON fence is harmless, extra content and missing UIN are withheld",()=>{
  const check=text=>releaseAnswer("Policy loan?","auto",model(text)).status;
  const json=JSON.stringify({uin:qa.original,topic:"loan",page:30});
  const block="```json\n"+json+"\n```";
  assert.equal(check(block),"supported");
  for(const text of [block+block,"OK "+block,block+" Guaranteed",'{"topic":"loan","page":30}'])
    assert.equal(check(text),"refer");
});

function simulator(uin) {
  return runInNewContext(readFileSync(new URL("../policy.js",import.meta.url),"utf8")+";({defaults,evaluate,audit})",
    {SabootQA:qa,SabootProducts:qa.products,location:{search:"?uin="+uin},URLSearchParams});
}
test("the same numbers produce plan-specific results and adviser wording is not transferable",()=>{
  const values=["Lapsed","Paid-up","Lapsed","Paid-up"];
  for(const [i,p] of plans.entries()){
    const {defaults,evaluate,audit}=simulator(p.uin);
    const s={...defaults,event:"premium"};
    const r=evaluate(s);
    assert.equal(r.value,values[i]);
    assert.equal(r.page,qa.catalogue(p.uin).grace.page);
    assert.ok(audit(s,r.text).pass);
    assert.equal(evaluate({...s,days:15}).value,"Check cutoff");
    assert.equal(evaluate({...s,year:"partial"}).value,"Lapsed");
    if(p.rate) {
      assert.equal(evaluate({...defaults,basis:10}).value,p.rate===110?"₹11 lakh":"₹10 lakh");
      assert.equal(evaluate({...defaults,event:"loan",basis:10}).value,"₹5 lakh");
    }
    for(const other of plans.filter(o=>o!==p)){
      const sim=simulator(other.uin);
      assert.equal(sim.audit({...sim.defaults,event:"premium"},r.text).pass,false);
    }
  }
});
