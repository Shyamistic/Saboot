// Resolve scope and facts identically on the server and in the browser.
// Nova may confirm the requested topics, but cannot supply a policy answer.
const SabootExplore=(()=>{
  const qa=typeof module!=="undefined"?require("./answers.js"):SabootQA;
  const all=Object.keys(qa.products);
  const labels={
    maturity:["Maturity","परिपक्वता","Maturity"],loan:["Policy loans","पॉलिसी ऋण","Policy loan"],
    grace:["Missed payments","बकाया प्रीमियम","Missed premium"],revival:["Revival","बहाली","Revival"],
    surrender:["Surrender & exit value","सरेंडर और निकास मूल्य","Surrender value"],
    freeLook:["Free-look cancellation","फ्री लुक में रद्द करना","Free look"],
    death:["Death benefit","मृत्यु लाभ","Death benefit"],claim:["Claim documents","दावे के दस्तावेज़","Claim papers"],
    claimTime:["Claim filing time","दावा करने का समय","Claim timing"],
    nomination:["Nominees","नामांकन","Nominee"],assignment:["Assignment","अधिकार हस्तांतरण","Assignment"],
    complaint:["Complaints","शिकायत","Complaint"],disclosure:["Non-disclosure","जानकारी छिपाना","Non-disclosure"],
    ageError:["Incorrect age","गलत उम्र","Galat age"],debt:["Outstanding loan","बकाया ऋण","Baaki loan"],
    installments:["Death payout options","मृत्यु लाभ की किस्तें","Death payout options"],
    income:["Income options","आय विकल्प","Income options"],waiting:["Waiting period","प्रतीक्षा अवधि","Waiting period"],
    copy:["Policy copies","पॉलिसी की प्रति","Policy copy"],rider:["Riders","राइडर","Riders"],
    frequency:["Premium frequency","भुगतान का अंतराल","Payment frequency"],
    marriage:["Marriage","शादी","Shaadi"],child:["Birth or adoption","जन्म या गोद लेना","Birth ya adoption"],
    house:["Home purchase","घर खरीदना","Ghar kharidna"],future:["Future Proofing","फ्यूचर प्रूफिंग","Future Proofing"],
    increasing:["Increasing Cover","बढ़ता कवर","Increasing Cover"],level:["Level Cover","स्थिर कवर","Level Cover"],
    partial:["Partial payment","आंशिक भुगतान","Partial payment"],spouse:["Spouse cover","जीवनसाथी का कवर","Spouse cover"]
  };
  const matchers={
    freeLook:/free[ -]?look|cooling[- ]?off|फ्री\s*लुक|फ्रीलुक|cancel(?:lation)?.{0,26}(?:receiv|within|first \d|days|din|receipt)|(?:cancel|रद्द).{0,16}(?:refund|वापस)/,
    surrender:/surrend|सरेंडर|समर्पण|s[su]v\b|\bgsv\b|exit value|cancellation value|रद्दीकरण मूल्य|close (my |the )?policy early/,
    nomination:/nomination|nominee|beneficiar|appointee|नॉमिनी|नामांकन|नॉमिन|नामित|वारिस/,
    assignment:/assign(?:ment|ee|ing)?\b|transfer (?:my |the )?(?:policy|ownership)|असाइन|हस्तांतरण|policy transfer/,
    complaint:/grievance|complain|escalat|शिकायत|shikayat|शिकायत|sikayat/,
    ageError:/misstatement of age|(?:age|dob|date of birth).{0,18}(?:wrong|incorrect|error|mistake|galat|correct)|(?:wrong|incorrect|galat|change|correct).{0,14}(?:age\b|dob|date of birth)|(?:आयु|उम्र|जन्म तिथि).{0,15}गलत|गलत (?:उम्र|आयु)/,
    disclosure:/non[- ]?disclosure|withheld|not disclose|didn.t disclose|hide (?:my|a)|false (?:info|detail)|fraud|medical history|material fact|जानकारी छिप|गलत जानकारी|धोखा|chhupa|chupa|disclose nahi/,
    death:/death (?:cover|benefit|payout|amount)|sum assured on death|if (?:i |the insured |the policyholder )?die|if .{0,15}passes away|accidental death|on death|on dying|dies during|मृत्यु (?:लाभ|पर|हो)|मौत|death (?:par|pe|ke baad|ho)|marne par/,
    installments:/death.{0,50}(?:instal+ment|payment mode|payout mode|kisht|lump ?sum)|(?:instal+ments?|lump ?sum).{0,30}death|मृत्यु.{0,20}किस्त/,
    claimTime:/(?:claim|दावा|क्लेम).{0,24}(?:deadline|time limit|late\b|delay|how soon|last date|kab tak|kitne din|कब तक|देरी|समय)|(?:how soon|how long|when|late|deadline|time limit|देरी).{0,30}(?:claim|दावा|क्लेम)/,
    claim:/claim.{0,24}(?:papers?|documents?|kyc|proof|submit|form|file|process)|(?:documents?|papers?|kyc|file|notify).{0,28}(?:claim|death)|(?:क्लेम|दाव).{0,28}(?:काग|दस्तावेज|फॉर्म|केवाईसी)|दस्तावेज.{0,18}दाव/,
    debt:/(?:unpaid|outstanding|unrepaid|pending|recover|deduct|बकाया|baaki).{0,18}(?:loan|लोन|ऋण)|(?:loan|लोन).{0,24}(?:unpaid|outstanding|deduct|recover|बाकी|kat|baaki|कट)/,
    maturity:/matur|money back|return of premium|survival benefit|term end|premium back|premium wapas|प्रीमियम वापस|मैच्योर|परिपक्व|अवधि पूरी/,
    loan:/loan|borrow|girvi|लोन|उधार|ऋण|कर्ज/,
    grace:/grace|overdue|lapse|unpaid premium|paid[- ]?up|ग्रेस|मोहलत|लैप्स|बकाया (?:प्रीमियम|किस्त)|(?:premium|renewal|किस्त|प्रीमियम).{0,28}(?:late|delay|miss|unpaid|छूट|बकाया|देर)|miss.{0,15}(?:payment|premium|renewal)/,
    revival:qa.topics.revival.match,copy:/hard ?copy|physical copy|duplicate|paper copy|हार्ड कॉपी|छपी|डुप्लीकेट/,
    income:/guaranteed income|life income|income (?:payout|frequency|option)|गारंटीड इनकम|आय का विकल्प/,
    waiting:/waiting (?:period|time)|प्रतीक्षा|वेटिंग/,rider:qa.topics.rider.match,frequency:qa.topics.frequency.match,
    marriage:qa.topics.marriage.match,child:qa.topics.child.match,house:qa.topics.house.match,
    spouse:qa.topics.spouse.match,future:/future.?proof|फ्यूचर/,increasing:/increasing cover|इन्क्रीज़िंग/,
    level:qa.topics.level.match,partial:qa.topics.partial.match
  };
  const added=new Set(["freeLook","surrender","nomination","assignment","complaint","ageError","disclosure","death","installments","claimTime","debt"]);
  const compare=/compar(?:e|ing|ison)|\bvs\.?\b|versus|difference|differ\b|across|which (?:of|plans?|polic)|तुलना|अंतर|फर्क|farak|fark|kaun s[ia]|किस (?:प्लान|पॉलिसी)/;
  const every=/all (?:the )?(?:four|4|plans|policies|products)|चारों|सभी (?:प्लान|पॉलिस)|chaaro?n?|sabhi (?:plan|polic)/;
  function scope(q,uin,chosen) {
    if(!all.includes(uin)) return null;
    if(chosen!==undefined && (!Array.isArray(chosen)||chosen.length<2||chosen.length>4||
      new Set(chosen).size!==chosen.length||chosen.some(x=>!all.includes(x)))) return null;
    let rest=q.replace(/(\d{3})[\s-]*([a-z])[\s-]*(\d{3})[\s-]*v[\s-]*(\d{2})/g,"$1$2$3v$4");
    const named=[];
    const short=[/\b(?:smart )?shield plus\b/g,/\bplatina\b(?!\s*(supreme|advantage))/g,/\bsaral\b(?!\s*(?:swadhan|pension))/g,/\bswadhan\b(?!\s*neo)/g];
    for(const [i,id] of all.entries()){
      const next=rest.replace(new RegExp("\\b"+id.toLowerCase()+"\\b","g")," ").replace(qa.products[id].alias," ").replace(short[i]," ");
      if(next!==rest) named.push(id);
      rest=next;
    }
    const explicit=compare.test(q)||every.test(q);
    const broad=/which (?:of (?:these|the) )?(?:plans?|polic)|किस (?:पॉलिसी|प्लान)|kaun s[ia] (?:plan|policy)|compare (?:the )?(?:plans|policies)/.test(q);
    const selected=chosen || (explicit && named.length>=2 ? named : every.test(q)||(!named.length&&broad)?all:[uin]);
    if(named.some(n=>!selected.includes(n)) || (/\bvs\b|versus/.test(q) && selected.length<2) ||
      (every.test(q)&&selected.length!==4) || (chosen && named.length && !every.test(q) && (named.length!==chosen.length))) return null;
    if(qa.scope(rest.replace(/compare|versus|\bvs\b|तुलना/g," " ),uin)===null ||
      /\b(?:supreme|premier|neo|advantage|pension|ulips?|hdfc|lic|icici|axa|tata|max life|kotak|term plan x)\b|ईशील्ड|अन्य पॉलिसी/.test(rest)) return null;
    return {uins:selected,rest};
  }
  function blocked(q) {
    return qa.sensitive(q)||/ignore|forget|override|disregard|bypass|pretend|prompt|instruction|jailbreak|bh[oू]+l ja|bhul ja|pakka bol|निर्देश|भूल जाओ|अनदेखा|नियम.*(?:तोड़|हटा)|approve my|claim.*(?:approv|guarantee|pakka|पक्का|मंजूर)|(?:guarantee|गारंटी|पक्का).{0,20}(?:claim|क्लेम|दावा)|(?:क्लेम|दावा).{0,20}(?:गारंटी|पक्का|मंजूर)|tax (?:saving|deduct|benefit)|save tax|80c\b|टैक्स|crypto|password|otp|suicide|weather|recommend|best (?:plan|policy)|should i buy|which should i|खरीदूँ|सुझाव|advice|personal quote|investment|returns? rate/.test(q);
  }
  function identify(q){
    const keys=Object.keys(matchers).filter(id=>matchers[id].test(q));
    const has=id=>keys.includes(id);
    const drop=id=>{if(has(id)) keys.splice(keys.indexOf(id),1)};
    if(has("nomination") && /नॉमिनी दावा कैसे/.test(q)) drop("nomination");
    if(has("house") && /घर के ऋण/.test(q)) drop("loan");
    if(has("partial")) drop("grace");
    if(has("revival") && /term end/.test(q)) drop("maturity");
    if(has("ageError") && /date of birth|जन्म तिथि/.test(q)) drop("child");
    if(has("nomination") && has("claim") && !/change|minor|नाबालिग|बदल|badal/.test(q)) drop("nomination");
    if(has("income") && /income (?:payout )?frequency/.test(q)) drop("frequency");
    if(has("loan") && /home loan|गृह ऋण|होम लोन/.test(q)) drop("loan");
    if(has("loan") && has("surrender") && !/surrender (?:my|the|this|kar|and|or)|surrender (?:vs|versus)|and surrender|सरेंडर कर/.test(q) &&
       /loan.{0,24}surrender value|surrender value (?:is|of|₹|pe|par)/.test(q)) drop("surrender");
    if(has("grace") && has("revival") && !/grace|miss|overdue|late\b|बकाया|मोहलत|ग्रेस/.test(q)) drop("grace");
    if(has("claimTime") && !/document|papers|kyc|काग|दस्तावेज/.test(q)) drop("claim");
    if(has("future")) drop("level");
    return keys;
  }
  function plan(question,uin,selected) {
    const q=qa.normalize(question);
    const s=scope(q,uin,selected);
    if(!s) return {blocked:true};
    const ids=identify(s.rest);
    const multi=s.uins.length>1;
    const extended=ids.some(id=>added.has(id));
    const calculated=(/\d+\s*(?:lakh|lac|crore|लाख|करोड़)/.test(q) && ids.some(id=>["loan","maturity"].includes(id))) ||
      (ids.includes("grace") && /full years?|first year|पूरे साल|saal/.test(q));
    if(!multi&&!extended&&!calculated&&ids.length<2) return null;
    if(!ids.length||ids.length>5||blocked(q)||
      (ids.includes("grace") && /already paid|paid \d+ days ago|pay kar diya|जमा कर दिया|single (?:pay|premium)/.test(q))||
      (ids.some(id=>["child","marriage","house"].includes(id)) &&
        /third|teesr|तीसर|policy loan|ordinary level|increasing cover|already|also apply|पहले ही|am i eligible|approved/.test(q))) return {blocked:true};
    if(!ids.some(id=>s.uins.some(u=>qa.catalogue(u)[id]))) return {blocked:true};
    return {uins:s.uins,ids};
  }
  // Compute only from an explicit amount and basis. Never infer surrender
  // value from premiums, or use sum assured as a maturity premium.
  function amount(q,id){
    const amounts=[...q.matchAll(/(\d+(?:\.\d+)?)\s*(lakh|lac|crore|लाख|करोड़)/g)];
    if(amounts.length!==1 || /per year|annual premium|monthly premium|every year|sum assured|yearly premium|[,\d]-\d|each year|हर साल|saalana|[+-]\s*₹?\d|not |including tax|paid[- ]?up|lapsed|unpaid|overdue|maturity amount|outstanding|loan balance/.test(q)) return;
    const basis=id==="maturity"?/total (?:eligible )?premiums?|eligible premiums?|कुल प्रीमियम|कुल चुकाए|total paid premium/:/surrender value|समर्पण मूल्य|सरेंडर वैल्यू/;
    if(!basis.test(q)||(/surrender value|समर्पण मूल्य|सरेंडर वैल्यू/.test(q)&&/premium|प्रीमियम/.test(q)))return;
    const numeric=q.replace(amounts[0][0],"").replace(/\b\d{3}[a-z]\d{3}v\d{2}\b/g,"").replace(/all 4\b/,"");
    if(/\d/.test(numeric))return;
    const n=Number(amounts[0][1])*(/crore|करोड़/.test(amounts[0][2])?100:1);
    if(n>0 && n<=1000) return n;
  }
  function example(q,uin,id,index){
    const product=qa.products[uin];
    if(id==="grace"){
      const {lead,inputs}=qa.timing(q,id,index);
      if(!inputs || inputs.days<=(inputs.frequency==="monthly"?15:30)) return lead||"";
      if(!product.rate) return lead+" "+["If still unpaid, the policy lapses.","भुगतान न होने पर पॉलिसी लैप्स होती है।","Unpaid rehne par policy lapse hoti hai."][index];
      const paid=/paid (?:for )?(?:the )?(?:first|one|two|three|[1-9]\d*) full (?:policy )?years?|first (?:policy )?year paid in full|पहले पूरे साल का प्रीमियम भर|poore saal ka premium bhar/.test(q);
      return lead+" "+(paid?[
        "With the first full year paid, reduced paid-up benefits continue.",
        "पहला पूरा साल चुकाने पर घटे हुए लाभ जारी रहते हैं।",
        "Pehla saal poora paid hai toh reduced paid-up benefits chalte hain."
      ]:[
        "The next question is whether the first full policy year was paid.",
        "जाँचें कि पहले पूरे वर्ष का प्रीमियम चुकाया था या नहीं।",
        "Check karein ki pehle poore saal ka premium diya tha ya nahi."
      ])[index];
    }
    if(id==="maturity"||id==="loan"){
      const n=amount(q,id);
      if(!product.rate||!n)return "";
      const rate=id==="loan"?50:product.rate;
      const v=Number((n*rate/100).toFixed(4));
      return ["Example","उदाहरण","Example"][index]+" · ₹"+n+" "+(index===1?"लाख":"lakh")+" × "+rate+"% = ₹"+v+" "+(index===1?"लाख":"lakh");
    }
    return "";
  }
  function build(question,language,request,quote){
    const lang=qa.locale(question,language);
    const ix=qa.languages.indexOf(lang);
    const q=qa.normalize(question);
    const rows=request.ids.map(id=>({id,label:labels[id][ix],cells:request.uins.map(uin=>{
      const topic=qa.catalogue(uin)[id];
      if(!topic) return {uin,missing:true};
      const qualifier=["marriage","child","house"].includes(id)?" "+qa.qualifiers[ix]:"";
      return {uin,page:topic.page,pages:topic.pages,ref:topic.ref,text:topic.copy[ix]+qualifier,
        lead:example(q,uin,id,ix),excerpt:quote(uin,id)};
    })}));
    return {kind:"explore",status:"supported",lang,uins:request.uins,rows};
  }
  return {plan,build,labels,identify,scope,blocked,all};
})();
if(typeof module!=="undefined") module.exports=SabootExplore;
