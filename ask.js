const suggestions = shieldPlan ? [
  ["marriage", "Shaadi ke baad cover automatically badhega?"],
  ["premium", "मासिक प्रीमियम की ग्रेस अवधि कितनी है?"],
  ["house", "How much can my cover grow if I buy a home?"],
  ["child", "Can I increase my cover after adopting a child?"]
] : [
  ["trend","Maturity par kitna paisa milega?"],
  ["file","क्या पॉलिसी पर लोन मिल सकता है?"],
  ["premium","What if my monthly premium is 20 days overdue?"],
  policy.topics.waiting?["clock","How long is the waiting period?"]:
    policy.topics.income?["calendar","How does Guaranteed Income work?"]:["shield","How can I revive a lapsed policy?"]
];
const followUps = !shieldPlan ? {
  en:["Is there a maturity benefit?","Can I borrow against my policy?"],
  hi:["मैच्योरिटी पर क्या मिलेगा?","क्या पॉलिसी पर लोन मिल सकता है?"],
  mix:["Maturity par kitna paisa milega?","Policy loan milta hai kya?"]
} : {
  en:["Does marriage automatically increase cover?", "How long is monthly premium grace?"],
  hi:["क्या शादी के बाद कवर अपने आप बढ़ता है?", "मासिक प्रीमियम की मोहलत कितनी है?"],
  mix:["Shaadi ke baad cover khud badhega kya?", "Monthly premium ka grace kitna hai?"]
};
const answerPane = $("#exchange");
const sources = $("#sources");
const question = $("#question");
const form = $("#ask-form");
const local = location.protocol === "file:";
let endpoint = false;
let last = null;
let busy = false;
let pendingComparison;
actions.saveReport=reader.save;

function welcome() {
  reader.reset();
  pendingComparison=undefined;
  answerPane.innerHTML = `<div class="welcome">
    <div class="art ${shieldPlan?"marriage":"premium"}"></div>
    <h2>What would you like to know?</h2>
    <p>Ask about all ${policy.count} pages of ${policy.label} or name plans to compare.</p></div>
    <button class="open-study" data-action="comparePlans">${icon("sliders")} Compare policies <small>4 plans · ${Object.keys(SabootExplore.labels).length} topics</small>${icon("arrow")}</button>
    <div class="prompts">${suggestions.map(([symbol,label],i)=>`<button data-question="${i}">${icon(symbol)}<span>${label}</span>${icon("arrow")}</button>`).join("")}</div>`;
  sources.innerHTML = `<div class="row"><h2>Policy source</h2>${icon("book")}</div>
    <div class="source-doc">${icon("file")}<div><strong>${policy.name}</strong><p>UIN ${policy.uin} · ${policy.count} pages</p></div></div>
    <div class="buttons">${pdfLink(policy.start)}${action("library","Browse policies","book","link")}</div>
    <hr><h3>How answers are checked</h3>
    <ol class="steps"><li>Identify the policies and topics in your question.</li>
    <li>Check each answer against its own UIN, clause and page.</li>
    <li>Show the supported wording or refer the question for review.</li></ol>
    <hr><h3>Try a multi-part question</h3><div class="prompts">
      ${["Compare all four policies on charges for a duplicate physical copy.","Compare all four plans on maturity, loans and surrender.","Monthly premium 20 din late hai. Grace aur revival kaise kaam karte hain?","चारों पॉलिसी में मृत्यु लाभ और दावा करने के लिए कौन से दस्तावेज़ चाहिए?"].slice(endpoint||!local?0:1).map(q=>`<button data-retry="${escapeHTML(q)}">${escapeHTML(q)}${icon("arrow")}</button>`).join("")}</div>`;
}
async function connect() {
  if (!local) {
    try {
      const response=await fetch("/api/status",{signal:AbortSignal.timeout(3000)});
      const status=await response.json();
      endpoint=response.ok && status.uins?.includes(policy.uin);
      if(endpoint) {
        $("#connection").textContent="Amazon Nova · "+status.region;
        const route=status.model.startsWith("apac.")?" via the APAC inference profile":"";
        $("#privacy").textContent="Questions may go to Amazon Bedrock"+route+". Leave out personal details.";
      }
    } catch { endpoint=false; }
  }
  if (!endpoint) {
    $(".full-check").hidden=true;
    $("#connection").textContent="Local policy guide";
    $("#privacy").textContent="Local mode uses the built-in policy guide. Questions stay in this browser.";
  }
  $("#send").disabled=false;
}

function displayAnswer(input,result) {
  if(result.kind==="explore")return reader.show(input,result);
  const supported=result.status==="supported";
  const source=result.source==="nova"?"Amazon Nova + policy rules":"Local policy rules";
  last=supported?{result,source}:null;
  answerPane.innerHTML=`<div class="bubble">${escapeHTML(input)}</div>
    <span class="badge ${supported?"good":"warn"}">${icon(supported?"check":"info")}${supported?"Clause matched":"Needs clarification"}</span>
    <p class="reply" lang="${result.lang==="hi"?"hi":"en"}">${escapeHTML(result.text)}</p>
    <p class="note">${source} · General policy explanation</p>
    <div class="buttons">${supported?action("proofAnswer","Save proof card","cards"):""}
      ${result.event?action("tryEvent",result.inputs?"Try this timing":"Try a sample scenario","sliders","link"):""}
      ${action("restart","Start over","reset","link")}</div>`;
  sources.innerHTML=supported?`<div class="row"><h2>Answer evidence</h2>${icon("book")}</div>
    <div class="source-doc">${icon("file")}<div><strong>${policy.name}</strong><p>UIN ${policy.uin}</p></div></div>
    <h3>${result.title}</h3><p class="source-ref">Part C · ${result.ref}</p>
    ${result.excerpt ? `<blockquote lang="en">${escapeHTML(result.excerpt)}</blockquote>` : ""}
    <div class="buttons">${result.pages.map(page=>pdfLink(page)).join("")}</div>
    <hr><h3>Governance check</h3>
    <p class="checkline">${icon("check")} ${result.source==="nova"?"Nova and local rules agree":"Local topic matched"}</p>
    <p class="checkline">${icon("check")} ${result.source==="nova"?"PDF excerpt verified for "+policy.uin:"Policy page and clause mapped"}</p>
    <p class="checkline">${icon("check")} Controlled wording used</p>
    <p class="note">Check the original wording and your schedule for individual eligibility.</p>`
    :`<h2>Answer withheld</h2><p class="wording">Name the policies and the benefits you want to compare, or use the policy selector to check a single plan.</p>
      <div class="prompts">${followUps[result.lang].map(q=>`<button data-retry="${escapeHTML(q)}">${icon("chat")}<span>${escapeHTML(q)}</span>${icon("arrow")}</button>`).join("")}</div>
      <div class="buttons">${action("library","Browse policy library","book")}</div>`;
}
function offlineAnswer(q,lang,compare) {
  const request=SabootExplore.plan(q,policy.uin,compare);
  if(request && !request.blocked) return {...reader.local(q,lang,request),source:"local"};
  return {...SabootQA.render(q,lang,request?.blocked?{topic:"other"}:undefined,policy.uin),source:"local"};
}
function blockPrivate(input) {
  if (!SabootQA.sensitive(input)) return false;
  last=null;
  const lang=SabootQA.locale(input,$("#locale").value);
  const warning={
    en:"Remove phone numbers, email addresses and identifiers before asking. This question was not submitted.",
    hi:"सवाल नहीं भेजा गया। कृपया फ़ोन, ईमेल और पहचान नंबर हटाएँ।",
    mix:"Sawaal nahi bheja gaya. Phone, email aur ID number hata kar dobara poochhein."
  };
  welcome();
  answerPane.innerHTML='<p class="wording" role="alert">'+warning[lang]+'</p>';
  question.focus();
  return true;
}
async function verifiedExcerpt(result) {
  if(result.source!=="nova" || typeof result.excerpt!=="string" || result.uin!==policy.uin) return false;
  const bytes=new TextEncoder().encode(result.excerpt);
  const digest=await crypto.subtle.digest("SHA-256",bytes);
  const hex=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,"0")).join("");
  return hex===SabootEvidence[policy.uin][result.id];
}
async function submitQuestion(input,compare) {
  if (busy || !input || blockPrivate(input)) return;
  reader.reset();
  pendingComparison=compare;
  const language=$("#locale").value;
  const full=endpoint && $("#wording").checked;
  $("#wording").disabled=true;
  const request=SabootExplore.plan(input,policy.uin,compare);
  last=null;
  busy=true;
  $("#send").disabled=true;
  $("#send").textContent="Checking…";
  question.disabled=true;
  $("#locale").disabled=true;
  selector.disabled=true;
  answerPane.innerHTML=`<div class="bubble">${escapeHTML(input)}</div><p class="checking">Checking policy clauses…</p>`;
  sources.innerHTML="<h2>Policy source</h2><p class='wording'>"+policy.name+" · "+policy.uin+"</p>";
  let allowLocal=false;
  try {
    let result;
    if (endpoint) {
      allowLocal=true;
      const response=await fetch("/api/ask",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({question:input,language,uin:policy.uin,compare,full}),signal:AbortSignal.timeout(20000)
      });
      allowLocal=response.status===429 || response.status===503;
      if (allowLocal) throw new Error("Nova is busy or the demo limit was reached. Try the local guide or come back later.");
      if (!response.ok) throw new Error("This question could not be checked. Please rephrase it.");
      result=await response.json();
    } else result=offlineAnswer(input,language,compare);
    // Discard any server prose that differs from the pinned browser catalogue.
    if(result.kind==="wording"){
      const verified=await WordingUI.verify(input,compare,full,result);
      WordingUI.show(input,language,verified);
      question.value="";
      return;
    } else if((full||SabootWording.scope(input,policy.uin,compare,false)) && endpoint && result.status==="supported"){
      throw new Error("The answer failed the local policy check.");
    } else if(result.kind==="explore") {
      if(!request || request.blocked || (endpoint && result.source!=="nova")) throw new Error("The comparison failed the local policy check.");
      const expected=reader.local(input,language,request);
      if(JSON.stringify(result)!==JSON.stringify({...expected,source:result.source})) {
        throw new Error("The comparison failed the local policy check.");
      }
      result={...expected,source:result.source};
    } else if(result.status==="supported") {
      if(request) throw new Error("The answer failed the local policy check.");
      const expected=SabootQA.render(input,language,undefined,policy.uin);
      if(expected.status!=="supported" || (endpoint && !(await verifiedExcerpt(result))) ||
         result.uin!==policy.uin || expected.id!==result.id || expected.page!==result.page || expected.text!==result.text) {
        throw new Error("The answer failed the local policy check.");
      }
      result={...expected,source:result.source,excerpt:result.excerpt};
    } else result={...SabootQA.render(input,language,{topic:"other"},policy.uin),source:result.source};
    displayAnswer(input,result);
    question.value="";
  } catch(error) {
    question.value=input;
    answerPane.innerHTML=`<h3>Answer unavailable</h3><p class="wording" role="alert">${escapeHTML(error.message)}</p>
      <div class="buttons">${allowLocal?action("useOffline","Check locally","book"):""}${action("restart","Start over","reset","link")}</div>`;
  } finally {
    $("#wording").disabled=false;
    busy=false;
    $("#send").disabled=false;
    $("#send").innerHTML="Ask Saboot "+icon("arrow");
    question.disabled=false;
    $("#locale").disabled=false;
    selector.disabled=false;
  }
}
actions.proofAnswer=()=>{
  if(!last) return;
  const {result,source}=last;
  storeCard({id:crypto.randomUUID(),created:new Date().toISOString(),
    result:{...result,status:"Policy explanation",title:"Topic",value:result.title},
    facts:[["Topic",result.title],["Language",{en:"English",hi:"हिन्दी",mix:"Hinglish"}[result.lang]]],
    notes:"General wording only. Check the schedule and applicable conditions.",version:policy.version,
    check:source+" · Clause matched"});
};
actions.tryEvent=()=>{
  if(!last?.result.event) return;
  state={...defaults,event:last.result.event,...last.result.inputs};
  drawInputs();
  changePage("simulator");
  toast("Illustrative inputs loaded. Set your own dates and amounts.");
};
actions.restart=()=>{last=null; question.value=""; $("#wording").checked=false; welcome(); question.focus();};
actions.useOffline=()=>{
  const q=question.value.trim();
  if(!q || blockPrivate(q)) return;
  displayAnswer(q,offlineAnswer(q,$("#locale").value,pendingComparison));
  question.value="";
};
sources.addEventListener("click",event=>{
  const retry=event.target.closest("[data-retry]");
  if (!retry || busy || $("#send").disabled) return;
  submitQuestion(retry.dataset.retry);
  answerPane.scrollIntoView({block:"start"});
});
answerPane.addEventListener("click",event=>{
  const choice=event.target.closest("[data-question]");
  if(choice && !$("#send").disabled) submitQuestion(suggestions[choice.dataset.question][1]);
});
form.addEventListener("submit",event=>{event.preventDefault();submitQuestion(question.value.trim());});
question.addEventListener("keydown",event=>{
  if(event.key==="Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    if(!$("#send").disabled) form.requestSubmit();
  }
});
$("#send").disabled=true;
welcome();
connect();
