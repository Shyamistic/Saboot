// Runs independently in the browser and Lambda. The pins cover the ordered
// page text, including appendices whose printed headers omit the UIN.
const SabootWording = (function(qa,x){
  const pins={
    "111N150V01":"55f313c8ee8b258f97a7e24eb671ff4ca08a538ced36880ca4f3505c3b598a0e",
    "111N133V06":"296d140be5947edb17d421cd4ae3b17f8fa994c1c1adb1a5da8da5e027fc6bc8",
    "111N128V02":"fe88127631e381046f4c19c005991e058744916c71477e79690b311df9fc1b52",
    "111N140V02":"97293d8b9f29866510e3ba6b948be66da160f251dd3aa326e26d3dbb1423adb7"
  };
  function scope(question,uin,compare,full){
    const q=qa.normalize(question);
    const s=x.scope(q,uin,compare);
    if(!s || x.blocked(q) || /personal|am i eligible|guarantee\b|pakka|पक्का|मंजूर|भूल|नज़रअंदाज़|मत मान|छोड़|bhool|niyam|rules?|system|jailbreak|pretend|approve|my status|my claim|confirm my|paid \d+ days ago|already paid|जमा कर|bhar diya|tax (?:benefit|advice)|\b(?:rent|eshield|bitcoin|recommendation)\b|another policy|दूसरी पॉलिसी|https?:|[<>{}]/.test(q))return;
    const ids=x.identify(s.rest);
    const plan=x.plan(question,uin,compare);
    if(ids.length>5 || (plan?.blocked && ids.length))return;
    if(/(?:third|fourth|3rd|4th|teesr.|तीसर.) (?:child|baby|bac|बच्च)|(?:age[d]?|i am|i'm|उम्र|आयु)\s*\d{2}\b|\b(?:paid|settled|credited|deposited)\b(?![- ]up)|claim.*(?:approv|confirm)|should i|buy now|best option|दावा.*मिलेगा|मेरा क्लेम|meri claim|tax advice|investment/.test(q))return;
    if(!full && (ids.length || qa.candidates(question,uin).length) &&
       !/duplicate|physical copy|anniversary|leap year|29(?:th)? (?:of )?feb|endorsement|डुप्लिकेट|प्रतिलिपि|वर्षगांठ|फरवरी/.test(q))return;
    return s;
  }
  const exclude=new Set(("the this that what how which who my your can could would will does shall must about and is are for with from into need where when why get have has have been there any policy policies plan plans sbi life document tell know mean means defined definition define under want explain please show find gives say says much like cost charge charges apply fee copy get make take give new may provide issued receive requirement required details all four compare between versus difference both kya hai hain aur par kaise kab kitna kitni karna mujhe mera meri kar ke liye nahi milta milega dena hota hoti hai agar").split(" "));
  const synonyms=[
    [/डुप्लिकेट|प्रतिलिपि|दूसरी कॉपी|dusri copy|replacement copy|another copy|reissue|lost (?:my |the )?(?:policy|document)|hard copy/gu,"duplicate physical"],
    [/वार्षिकोत्सव|वर्षगांठ|सालगिरह|saalgirah|anniversary date/gu,"anniversary"],
    [/फ़?रवरी|feb\b|leap (?:year|day)/gu,"february"],
    [/पता|पते|पता बदल|pata\b/gu,"address"],[/बोनस/gu,"bonus"],[/धोखा|धोखाधड़ी/gu,"fraud"],
    [/राइडर|rider[s]?/gu,"rider"],[/पृष्ठांकन|एंडोर्समेंट/gu,"endorsement"],[/शुल्क|चार्ज|kharcha|fees?/gu,"charge"],
    [/प्रीमियम/gu,"premium"],[/जन्म/gu,"birth"],[/उम्र|आयु/gu,"age"],[/लोकपाल/gu,"ombudsman"],
    [/संचार|पत्राचार/gu,"communication"],[/दुर्घटना/gu,"accident"],[/ब्याज/gu,"interest"],
    [/गवाह|gawah/gu,"witness"],[/मुद्रा/gu,"currency"],[/नामांकित|नॉमिनी/gu,"nominee"],
    [/नाबालिग/gu,"minor"],[/भुगतान/gu,"payment"],[/पॉलिसीधारक/gu,"policyholder"],[/मृत्यु/gu,"death"],
    [/witnesses/gu,"witness"],[/प्रस्ताव/gu,"proposal"],[/बीमित/gu,"assured"],[/हस्ताक्षर/gu,"signed"],
    [/दस्तावेज़/gu,"document"],[/पंजीकरण/gu,"registration"],[/कानून/gu,"law"],[/पत्र|डाक/gu,"post"],
    [/इलेक्ट्रॉनिक/gu,"electronic"],[/ईमेल|ई-मेल/gu,"email"],[/सेवा/gu,"servicing"],
    [/लिखित/gu,"writing"],[/सालाना/gu,"annualized"],[/जोखिम/gu,"risk"],[/जन्मदिन/gu,"birthday"],
    [/खो गई|खो गया|gum ho|kho gay/gu,"duplicate"],[/मूल प्रति/gu,"physical copy"],
    [/meaning|matlab|means/gu,"definition"],[/e-mail/gu,"email"],[/reprint/gu,"duplicate"]
  ];
  function words(t){
    return [...new Set((t.toLowerCase().replace(/e-mail/g,"email").match(/[a-z]{3,}/g)||[]).filter(w=>!exclude.has(w)).map(w=>w.replace(/witnesses/,"witness").replace(/ies$/,"y").replace(/(?<!s)s$/,"")))];
  }
  const cache=new WeakMap();
  function index(pages){
    if(cache.has(pages))return cache.get(pages);
    const rows=[],df=new Map();
    for(const [num,raw] of Object.entries(pages)){
      const page=Number(num);
      const body=raw.replace(/^.*?Page\s*\d+\s*of\s*\d+\s*(?:Policy (?:Number|Nu)_*\s*)?/i,"");
      // Keep a whole numbered paragraph. Never synthesize a rate from flattened
      // table columns, cut an exception off at an arbitrary token limit or
      // attach the number from a previous page to a continuation.
      const starts=[...body.matchAll(/(?:^|(?<=\s))(\d{1,3}(?:\.\d{1,2})+\.?|\d{1,3}\.)\s+(?=[A-Z(“"‘])/g)];
      const cuts=[...new Set([0,...starts.map(m=>m.index),body.length])];
      for(let i=0;i<cuts.length-1;i++){
        const excerpt=body.slice(cuts[i],cuts[i+1]).trim();
        if(excerpt.length<32||excerpt.length>1700||/\.{5}|…{2}|<<|_{4}|\d\.\d{3,}\s+\d|\bNA NA\b/.test(excerpt) ||
           !/[.!?)]$/.test(excerpt) && !/stamp duty$/i.test(excerpt))continue;
        const ref=excerpt.match(/^(\d+(?:\.\d+)*)(?:\.)?\s/)?.[1];
        const terms=words(excerpt);
        if(terms.length<4 || !raw.includes(excerpt))continue;
        for(const w of terms)df.set(w,(df.get(w)||0)+1);
        rows.push({id:page+"-"+(raw.length-body.length+cuts[i]),page,ref:ref?"§ "+ref:"PDF paragraph "+(i+1),excerpt,terms});
      }
    }
    const ix={rows,df};cache.set(pages,ix);return ix;
  }
  function rank(rest,pages){
    let q=rest;
    for(const [pattern,term] of synonyms)q=q.replace(pattern," "+term+" ");
    const terms=words(q).filter(t=>!["start","begin","happen","work","please","want","help"].includes(t));
    const {rows,df}=index(pages);
    const weight=t=>Math.log(1+rows.length/(df.get(t)||1));
    const anchor=terms.filter(t=>df.has(t)).sort((a,b)=>weight(b)-weight(a))[0];
    if(!anchor || (terms.length===1 && df.get(anchor)>rows.length*.15))return [];
    // A definition request should not compete with provisions that just
    // mention that term. Match the heading before "is" or "means" exactly.
    const definitions=rows.filter(r=>{
      const head=r.excerpt.match(/^\d+\. ([A-Za-z -]{3,55}?) (?:is|means) /);
      return head && words(head[1]).join(" ")===terms.join(" ");
    });
    const pool=definitions.length && /what is|define|means?|definition|matlab|क्या है|kya hai/.test(rest)?definitions:rows;
    return pool.map(r=>{
      const hits=terms.filter(w=>r.terms.includes(w));
      const score=(hits.length>=2||hits.includes(anchor)) ?
        hits.reduce((n,t)=>n+weight(t),0)/Math.pow(1+r.excerpt.length/500,.35):0;
      return {...r,score};
    }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score||a.page-b.page).slice(0,4)
      .map(({id,page,ref,excerpt})=>({id,page,ref,excerpt}));
  }
  function shortlist(s,library){
    return s.uins.map(uin=>({uin,options:rank(s.rest,library[uin])}));
  }
  function release(list,picks){
    if(!Array.isArray(picks)||picks.length!==list.length)return;
    const cells=[];
    for(const [i,{uin,options}] of list.entries()){
      const p=picks[i],hit=options.find(o=>o.id===p?.id);
      if(p?.uin!==uin||Object.keys(p).length!==2||(!hit&&p.id!=="none"))return;
      cells.push(hit?{uin,...hit}:{uin,missing:true});
    }
    if(cells.every(c=>c.missing))return;
    return {kind:"wording",source:"nova",status:"supported",cells};
  }
  return {pins,scope,shortlist,release};
})(typeof module!=="undefined"?require("./answers.js"):SabootQA,typeof module!=="undefined"?require("./explore.js"):SabootExplore);
if(typeof module!=="undefined")module.exports=SabootWording;
