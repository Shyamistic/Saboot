const suggestions = [
  ["marriage", "Shaadi ke baad cover automatically badhega?"],
  ["premium", "मासिक प्रीमियम की ग्रेस अवधि कितनी है?"],
  ["house", "How much can my cover grow if I buy a home?"],
  ["child", "Can I increase my cover after adopting a child?"]
];
const answerPane = $("#exchange");
const sources = $("#sources");
const question = $("#question");
const form = $("#ask-form");
const local = location.protocol === "file:";
let endpoint = false;
let last = null;
let busy = false;

function welcome() {
  answerPane.innerHTML = `<div class="welcome">
    <div class="art marriage"></div>
    <h2>What would you like to know?</h2>
    <p>Ask about a benefit, deadline or condition in Smart Shield Plus.</p></div>
    <div class="prompts">${suggestions.map(([symbol,label],i)=>`<button data-question="${i}">${icon(symbol)}<span>${label}</span>${icon("arrow")}</button>`).join("")}</div>`;
  sources.innerHTML = `<div class="row"><h2>Policy source</h2>${icon("book")}</div>
    <div class="source-doc">${icon("file")}<div><strong>${policy.name}</strong><p>UIN ${policy.uin} · 44 pages</p></div></div>
    ${pdfLink(25)}
    <hr><h3>How answers are checked</h3>
    <ol class="steps"><li>Identify one policy topic in your question.</li>
    <li>Match it to the document page and clause.</li>
    <li>Show the supported wording or refer the question for review.</li></ol>
    <p class="note">For amounts and dates, use the simulator to check a specific example.</p>`;
}
async function connect() {
  if (!local) {
    try {
      const response=await fetch("/api/status",{signal:AbortSignal.timeout(3000)});
      const status=await response.json();
      endpoint=response.ok && status.uin===policy.uin;
      if(endpoint) {
        $("#connection").textContent="Amazon Nova · "+status.region;
        const route=status.model.startsWith("apac.")?" via the APAC inference profile":"";
        $("#privacy").textContent="Questions may go to Amazon Bedrock"+route+". Leave out personal details.";
      }
    } catch { endpoint=false; }
  }
  if (!endpoint) {
    $("#connection").textContent="Local policy guide";
    $("#privacy").textContent="Offline mode uses local rules. Run npm start and open the local server for Amazon Nova.";
  }
  $("#send").disabled=false;
}

function displayAnswer(input,result) {
  const supported=result.status==="supported";
  const source=result.source==="nova"?"Amazon Nova + policy rules":"Local policy rules";
  last=supported?{input,result,source}:null;
  answerPane.innerHTML=`<div class="bubble">${escapeHTML(input)}</div>
    <span class="badge ${supported?"good":"warn"}">${icon(supported?"check":"info")}${supported?"Clause matched":"Needs clarification"}</span>
    <p class="reply" lang="${result.lang==="hi"?"hi":"en"}">${escapeHTML(result.text)}</p>
    <p class="note">${source} · General policy explanation</p>
    <div class="buttons">${supported?action("proofAnswer","Save proof card","cards"):""}
      ${result.event?action("tryEvent","Try in simulator","sliders","link"):""}
      ${action("restart","Start over","reset","link")}</div>`;
  sources.innerHTML=supported?`<div class="row"><h2>Answer evidence</h2>${icon("book")}</div>
    <div class="source-doc">${icon("file")}<div><strong>${policy.name}</strong><p>UIN ${policy.uin}</p></div></div>
    <h3>${result.title}</h3><p class="source-ref">Part C · ${result.ref}</p>
    ${result.excerpt ? `<blockquote lang="en">${escapeHTML(result.excerpt)}</blockquote>` : ""}
    <div class="buttons">${result.pages.map(page=>pdfLink(page)).join("")}</div>
    <hr><h3>Governance check</h3>
    <p class="checkline">${icon("check")} ${result.source==="nova"?"Nova and local rules agree":"Local topic matched"}</p>
    <p class="checkline">${icon("check")} Policy page and clause mapped</p>
    <p class="checkline">${icon("check")} Controlled wording used</p>
    <p class="note">Check the original wording and your schedule for individual eligibility.</p>`
    :`<h2>Answer withheld</h2><p class="wording">There was no single supported match. Try one question about a life event, premium, claim documents or plan option.</p>${action("library","Browse policy library","book")}`;
}
function offlineAnswer(q,lang) {
  return {...SabootQA.render(q,lang),source:"local"};
}
async function submitQuestion(input) {
  if (busy || !input) return;
  const language=$("#locale").value;
  last=null;
  busy=true;
  $("#send").disabled=true;
  $("#send").textContent="Checking…";
  question.disabled=true;
  answerPane.innerHTML=`<div class="bubble">${escapeHTML(input)}</div><p class="checking">Checking policy clauses…</p>`;
  sources.innerHTML="<h2>Policy source</h2><p class='wording'>SBI Life – Smart Shield Plus · 111N150V01</p>";
  try {
    let result;
    if (endpoint) {
      const response=await fetch("/api/ask",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({question:input,language}),signal:AbortSignal.timeout(20000)
      });
      result=await response.json();
      if(!response.ok) throw new Error(result.error);
    } else result=offlineAnswer(input,language);
    // Discard any server prose that differs from the pinned browser catalogue.
    if(result.status==="supported") {
      const expected=SabootQA.render(input,language);
      if(expected.id!==result.id || expected.page!==result.page || expected.text!==result.text) {
        throw new Error("The answer failed the local policy check.");
      }
      result={...expected,source:result.source,excerpt:result.excerpt};
    } else result={...SabootQA.render("",SabootQA.locale(input,language)),source:result.source};
    displayAnswer(input,result);
    question.value="";
  } catch(error) {
    question.value=input;
    answerPane.innerHTML=`<h3>Answer unavailable</h3><p class="wording" role="alert">${escapeHTML(error.message)}</p>
      <div class="buttons">${action("useOffline","Check locally","book")}${action("restart","Start over","reset","link")}</div>`;
  } finally {
    busy=false;
    $("#send").disabled=false;
    $("#send").innerHTML="Ask Saboot "+icon("arrow");
    question.disabled=false;
  }
}
actions.proofAnswer=()=>{
  if(!last) return;
  const {input,result,source}=last;
  storeCard({id:crypto.randomUUID(),created:new Date().toISOString(),
    result:{...result,status:"Policy explanation",title:"Topic",value:result.title},
    facts:[["Topic",result.title],["Language",{en:"English",hi:"हिन्दी",mix:"Hinglish"}[result.lang]],["Question",input]],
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
actions.restart=()=>{last=null; question.value=""; welcome(); question.focus();};
actions.useOffline=()=>{
  const q=question.value.trim();
  if(!q) return;
  displayAnswer(q,offlineAnswer(q,$("#locale").value));
  question.value="";
};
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
