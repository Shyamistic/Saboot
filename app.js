const $ = selector => document.querySelector(selector);
const icons = {
  chat:'M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-6 4v-4a2 2 0 0 1-1-2V5a2 2 0 0 1 2-2 M7 9h10 M7 13h6',
  sliders:'M4 6h8m4 0h4M4 18h3m4 0h9M4 12h2m4 0h10 M16 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M10 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M11 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  shield:'M12 2 21 6v6q0 6-9 10-9-4-9-10V6Z m-4 10 3 3 5-6',
  cards:'M5 6V4h14v2M4 9h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2 M6 13h5 M6 17h8',
  file:'M6 2h8l5 5v13q0 2-2 2H6q-2 0-2-2V4q0-2 2-2Z M13 2v6h6 M8 12h7m-7 4h5',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 2.9q-1 .4-1 2M12 17h.01',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v5 M12 7.5v.1',
  reset:'M3 11a9 9 0 1 1 2 7 M3 4v7h7',
  down:'m6 9 6 6 6-6', arrow:'M4 12h16m-6-6 6 6-6 6', x:'M6 6l12 12M6 18 18 6',
  marriage:'M13 14a5.5 5.5 0 1 1-11 0 5.5 5.5 0 1 1 11 0 M22 14a5.5 5.5 0 1 1-11 0 5.5 5.5 0 1 1 11 0 M12 2v3M6.5 3.5l1.4 2M17.5 3.5l-1.4 2',
  child:'M4 10Q6 4 12 4t8 6q4 2 0 5-2 6-8 6t-8-6q-4-3 0-5 M12 4q-4 5 1 4 M9 12v.5M15 12v.5M10 16q2 1.8 4 0',
  house:'m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9',
  premium:'M3 6h18v15H3zM3 11h18M8 3v5M16 3v5m-6 6 4 4m0-4-4 4',
  calendar:'M3 6h18v15H3zM3 11h18M8 3v5M16 3v5M8 15h.5M12 15h.5M16 15h.5',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  trend:'m2 17 7-7 4 4 8-9m-6 0h6v6',
  check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0m-14 0 3 3 5-6',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 15v2',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  external:'M14 4h6v6M20 4 10 14M10 5H4v15h15v-6',
  trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7'
};
function icon(name) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
}
document.querySelectorAll("[data-icon]").forEach(node=>node.outerHTML=icon(node.dataset.icon));
const escapeHTML = value => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const action = (id,label,symbol,style="secondary") => `<button class="${style}" data-action="${id}">${icon(symbol)}${label}</button>`;
const dialog = $("dialog");
function modal(title,html) {
  $("#modal-title").textContent=title;
  $("#modal-content").innerHTML=html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
let toastTimer;
function toast(label) {
  clearTimeout(toastTimer);
  $("#toast").textContent=label;
  $("#toast").hidden=false;
  toastTimer=setTimeout(()=>$("#toast").hidden=true,3500);
}

let state={...defaults};
let draft="";
let currentCard=null;
const storageKey="saboot.proof.v1"+(shieldPlan?"":"."+policy.uin);
const selector=$("#product");
for(const p of Object.values(SabootProducts)) selector.add(new Option(p.label,p.uin));
selector.value=policy.uin;
selector.onchange=()=>{
  if(Object.hasOwn(SabootProducts,selector.value) && selector.value!==policy.uin)
    location.assign("?uin="+selector.value+location.hash);
};
window.addEventListener("pageshow",()=>{selector.value=policy.uin;});
$("#policy-id").textContent="SBI Life · UIN "+policy.uin;
$("#version").textContent=policy.version+" · Independent prototype · UIN "+policy.uin;
function loadCards() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)||"[]").filter(c=>
      (c?.uin===policy.uin || (shieldPlan && c?.uin===undefined && !c?.result?.uin)) && typeof c?.id==="string" && typeof c?.result?.text==="string" &&
      Array.isArray(c.facts) && c.facts.length>=2 && c.facts.every(pair=>Array.isArray(pair) && pair.length===2));
  }
  catch { return []; }
}
let cards=loadCards();
function persist() {
  try { localStorage.setItem(storageKey,JSON.stringify(cards)); }
  catch { toast("Device storage unavailable. Download the card to keep it."); }
  updateCount();
}
function updateCount() {
  $("#count").textContent=cards.length||"";
}
function selectField(name,title,items) {
  return `<label class="field">${title}<span class="input"><select name="${name}">${Object.entries(items).map(([key,label])=>
    `<option value="${key}" ${state[name]===key?"selected":""}>${label}</option>`).join("")}</select>${icon("down")}</span></label>`;
}
function slider(name,title,min,max,step,start,end) {
  return `<div class="field range"><div class="row"><label for="${name}">${title}</label><output for="${name}" id="${name}-value"></output></div>
    <input type="range" name="${name}" id="${name}" min="${min}" max="${max}" step="${step}" value="${state[name]}">
    <div class="row scale"><span>${start}</span><span>${end}</span></div></div>`;
}
function drawInputs() {
  $(".out-actions").hidden=false;
  const premium=state.event==="premium";
  $("#events").style.gridTemplateColumns="repeat("+Object.keys(events).length+",1fr)";
  $("#events").innerHTML=Object.entries(events).map(([key,event])=>
    `<button data-event="${key}" aria-pressed="${state.event===key}">${icon(event.icon||key)}${event.label}</button>`).join("");
  if(!shieldPlan) {
    const waiting=state.event==="waiting";
    const loan=state.event==="loan";
    const dateField=`<label class="field">${events[state.event].day}<input type="date" name="date" value="${state.date}" min="2025-01-01" max="2034-12-31" required></label>`;
    if(premium && state.frequency==="yearly") state.year="complete";
    $("#settings").innerHTML=(premium?selectField("frequency","Payment frequency",frequency)+
      (savings?selectField("year","First policy year",state.frequency==="yearly"?{complete:yearOptions.complete}:yearOptions):""):
      waiting?selectField("cause","Cause of death",{other:"Non-accidental",accident:"Accident"}):
      slider("basis",loan?"Surrender value":"Eligible premiums paid",1,50,1,"₹1 lakh","₹50 lakh"))+
      dateField+(premium||waiting?slider("days",waiting?"Days from risk start":"Payment overdue by",1,60,1,"1 day","60 days"):"");
    $("#assumption-fields").innerHTML="<p id='assumption-copy'></p>";
    refresh();
    return;
  }
  $("#settings").innerHTML=(premium ? selectField("frequency","Payment frequency",frequency) : selectField("option","Plan option",options))+
    slider("amount","Original cover",25,300,5,"₹25 lakh","₹3 crore")+
    (state.event==="house" ? slider("loan","Home loan amount",5,150,5,"₹5 lakh","₹1.5 crore") : "")+
    `<label class="field">${events[state.event].day}<input type="date" name="date" value="${state.date}" min="2025-01-01" max="2034-12-31" required></label>`+
    (premium ? slider("days","Payment overdue by",1,60,1,"1 day","60 days") :
    slider("months","Request after "+events[state.event].after,0,12,1,"Same day","12 months"));
  $("#assumption-fields").innerHTML=(premium?"":selectField("history","Policy history",histories))+"<p id='assumption-copy'></p>";
  refresh();
}
function refresh() {
  draft="";
  $("#assumption-copy").textContent=assumptions(state);
  document.querySelectorAll("input[type=range]").forEach(input=>{
    const name=input.name;
    const n=state[name];
    input.style.setProperty("--progress",((n-input.min)/(input.max-input.min)*100)+"%");
    let value = money(n);
    if(name==="months") value=n===0?"Same day":n+" month"+(n===1?"":"s");
    if(name==="days") value=n+" day"+(n===1?"":"s");
    $("#"+name+"-value").textContent=value;
    input.setAttribute("aria-valuetext",value);
  });
  const r=evaluate(state);
  $("#result").innerHTML=`
    <div class="hero">
      <div class="art ${shieldPlan?state.event:"premium"}"></div>
      <div class="hero-copy">
        <span class="badge ${r.tone}">${icon(r.allowed?"check":"info")}${r.status}</span>
        <div class="caption">${r.title}</div>
        <div class="amount ${r.value.length>10?"small":""}">${r.value}</div>
        <div class="delta">${r.extra?icon("trend"):""}${r.delta}</div>
      </div>
    </div>
    <div class="explain">
      <div class="row"><h2>What this means</h2>${comparison(state)?action("compare","Compare dates","calendar","link"):""}</div>
      ${r.rows.map(([symbol,title,copy])=>`<div class="reason"><span>${icon(symbol)}</span><div><strong>${title}</strong><p>${copy}</p></div></div>`).join("")}
      <button class="evidence" data-action="evidence">${icon("book")}<span>View policy clauses <small>· Page ${r.page}</small></span>${icon("arrow")}</button>
    </div>`;
}

function compareDates() {
  const pair=comparison(state);
  if (!pair) return;
  const cases=[state,pair.other].map((scenario,i)=>{
    const result=evaluate(scenario);
    return `<div class="comparison"><div class="row"><strong>${pair.labels[i]}</strong><span class="badge ${result.tone}">${result.status}</span></div>
      <h3>${result.value}</h3><p>${result.delta}</p></div>`;
  }).join("");
  modal("Compare dates",`<p>${pair.title} · ${events[state.event].label}</p>${cases}
    <p>${pair.why}</p><div class="buttons">${action("swap","Try "+pair.labels[1],"arrow","primary")}${action("evidence","Policy clauses","book","link")}</div>`);
}

$("#simulator").addEventListener("input",event=>{
  const el=event.target;
  if (!el.name) return;
  if(el.type==="date" && !el.validity.valid) {
    $("#result").innerHTML='<div class="pad">Use a date between 1 Jan 2025 and 31 Dec 2034 for this sample policy.</div>';
    $(".out-actions").hidden=true;
    return;
  }
  state[el.name]=el.type==="range"?el.valueAsNumber:el.value;
  if (!$("input[type=date]").validity.valid) return;
  if(savings && el.name==="frequency") return drawInputs();
  $(".out-actions").hidden=false;
  refresh();
});
function pdfLink(page,brochure=false) {
  return `<a class="secondary" target="_blank" rel="noopener" href="${brochure?"assets/prospectus.pdf":policy.pdf}#page=${page}">${icon("file")}Open ${brochure?"prospectus":"policy"} · p. ${page}${icon("external")}</a>`;
}
function library() {
  modal("Policy library",Object.values(SabootProducts).map(p=>
    `<div class="doc"><h3>${p.name}</h3><p>UIN ${p.uin} · ${p.count} pages · ${Object.keys(SabootQA.catalogue(p.uin)).length} topics</p>
    <div class="buttons">${p===policy?'<span class="badge good">Selected</span>':'<a class="secondary" href="?uin='+p.uin+'#ask">Select plan</a>'}
    <a class="link" target="_blank" rel="noopener" href="${p.pdf}#page=${p.start}">Policy PDF ${icon("external")}</a>
    <a class="link" target="_blank" rel="noopener" href="${p.official}">SBI Life website ${icon("external")}</a></div></div>`).join("")+
    (shieldPlan?pdfLink(4,true):""));
}

function comparePlans() {
  const rows=Object.values(SabootProducts).map(p=>{
    const topics=SabootQA.catalogue(p.uin);
    return `<div class="doc"><div class="row"><h3>${p.label}</h3>${p===policy?'<span class="badge good">Selected</span>':'<a class="link" href="?uin='+p.uin+'#ask">Select plan</a>'}</div>
      <p>UIN ${p.uin}</p>${["maturity","loan"].map(key=>`<div class="clause"><b>${key==="loan"?"Policy loan":"Maturity"} · <a class="link" href="${p.pdf}#page=${topics[key].page}" target="_blank" rel="noopener">p. ${topics[key].page}</a></b><p>${topics[key].copy[0]}</p></div>`).join("")}</div>`;
  });
  modal("Compare policy rules",'<p>Check your schedule for the exact UIN. Each rule below links to its own policy document.</p>'+rows.join(""));
}
function evidence() {
  const r=evaluate(state);
  const e=events[state.event];
  if (!shieldPlan) {
    const t=policy.topics[state.event==="premium"?"grace":state.event];
    modal("Policy clauses",`<p>${policy.name} · UIN ${policy.uin}</p>
      <div class="clause"><b>Part C · ${r.ref}</b><p>${t.copy[0]}</p></div>
      <p>${assumptions(state)}</p><div class="buttons">${t.pages.map(n=>pdfLink(n)).join("")}</div>`);
    return;
  }
  const list=state.event==="premium" ? [
    ["9.1–9.3","Monthly premiums have 15 days of grace. Yearly and half-yearly premiums have 30 days."],
    ["9.4","The policy stays in force during grace. Outstanding and applicable balance premiums are recovered from an admissible death claim."],
    ["9.5–10.3","Unpaid cover lapses when grace expires. No benefits are payable during lapse. Revival has separate requirements."]]
    : [["Plan options 1–3 · p. 25","The schedule identifies the chosen option. Future Proofing requires Regular Pay, entry age up to 40 and at least the first anniversary."],
       [e.clause,(e.rate*100)+"% of original cover, capped at "+money(e.cap)+(state.event==="house"?" and the home loan amount":"")+". "+(state.event==="child"?"This example covers the first child only.":"Available once per term.")],
       ["3.6–3.9","An increase is optional and costs more. Both changes start at the anniversary on or after written acceptance."],
       ["3.10","Write to the insurer within six months of the event. Exact cutoff dates require confirmation."],
       ["3.11","In force, age 45 or below when exercising, enough remaining term, no rider claims and standard rates at inception and any revival. Written acceptance required."],
       ["3.12","Certified or self-attested copies required. "+e.evidence]];
  modal("Policy clauses",`<p>${policy.name} · ${policy.uin}</p><h3>Part C · ${e.label}</h3>${list.map(([title,body])=>`<div class="clause"><b>${title}</b><p>${body}</p></div>`).join("")}
    <p>Summaries of the policy wording. Check the original document for all conditions.</p>
    <div class="buttons">${pdfLink(r.page)}${state.event==="premium"?"":pdfLink(r.page===26?25:26)}</div>`);
}
function factList(entries) {
  return `<dl>${entries.map(([label,value])=>`<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join("")}</dl>`;
}
function exampleDraft() {
  if(state.event==="loan") return "I can borrow my full surrender value immediately, interest free.";
  if(state.event==="waiting") return "Full death cover is guaranteed from day one for every cause.";
  if(state.event==="maturity") return "The maturity benefit is a guaranteed annual return on all payments including tax.";
  if (state.event==="premium") return "You’re always covered for 60 days after a missed premium, with no deductions.";
  const trigger = {marriage:"get married",child:"have your first child",house:"buy a home"}[state.event];
  return "Your cover automatically increases to "+money(state.amount*1.5)+" as soon as you "+trigger+", at the same premium.";
}
function governance() {
  if (!$("input[type=date]").validity.valid) {
    $("#governance").innerHTML=`<div class="panel pad"><p>Enter a valid scenario date before checking a draft.</p>
      <div class="buttons">${action("edit","Edit scenario","arrow","primary")}</div></div>`;
    return;
  }
  const r=evaluate(state);
  $("#governance").innerHTML=`<div class="grid">
    <div class="panel pad">
      <div class="row"><h2>Adviser statement</h2>${action("example","Use example","reset","link")}</div>
      <label class="field">Paste or edit a draft<textarea id="draft" maxlength="2500" rows="6" placeholder="Enter a statement about this scenario"></textarea></label>
      <div class="note">${icon("lock")}<span>Local rule checks. Only the exact policy-based wording below can pass.</span></div>
      <hr><div class="row"><h3>Current scenario</h3>${action("edit","Edit","sliders","link")}</div>
      ${factList(facts(state))}
    </div>
    <div class="panel pad">
      <div class="row"><h2>Governance check</h2><span id="verdict"></span></div>
      <div id="findings" aria-live="polite"></div>
      <hr><h3>Policy-based wording</h3><p class="wording">${r.text}</p>
      <div class="buttons">${action("correct","Use this wording","check","primary")}${action("evidence","Policy clauses","book","link")}</div>
      <div id="pass-actions"></div>
    </div></div>`;
  const input=$("#draft");
  input.value=draft || exampleDraft();
  input.oninput=checkDraft;
  checkDraft();
}
function checkDraft() {
  draft=$("#draft").value;
  const auditResult=audit(state,draft);
  $("#verdict").innerHTML=auditResult.pass?'<span class="badge good">Wording matches</span>':'<span class="badge warn">Sharing blocked</span>';
  $("#findings").innerHTML=auditResult.pass?
    '<p class="wording">The draft matches the checked explanation for these inputs. Changing the scenario requires a new check.</p>':
    auditResult.issues.map(issue=>`<div class="clause"><b>§ ${issue.ref}</b><p>${issue.reason}</p></div>`).join("");
  $('[data-action="correct"]').hidden=auditResult.pass;
  $("#pass-actions").innerHTML=auditResult.pass?action("save","Create proof card","cards","primary"):"";
}
function saveCard() {
  const r=evaluate(state);
  const fromReview=location.hash==="#governance";
  if (!audit(state,fromReview?$("#draft").value:r.text).pass) return;
  const pair=comparison(state);
  const card={id:crypto.randomUUID(),created:new Date().toISOString(),
    comparison:pair ? "Alternative example · "+pair.title+" · "+pair.labels[1]+" · "+evaluate(pair.other).status : "",
    result:r, facts:facts(state), notes:assumptions(state), version:policy.version,
    check:fromReview?"Draft matched checked wording":"Generated from policy rules",
    documents:r.allowed && state.event!=="premium"?events[state.event].evidence:""};
  storeCard(card);
}
function storeCard(card) {
  card.uin=policy.uin;
  cards=[card,...cards];
  persist();
  showProof(card);
}
function proofLines(c) {
  return [c.result.text,c.comparison,c.documents?"Evidence required · "+c.documents:"",c.notes,
    "Part C · "+c.result.ref+" · "+(c.result.pages?.length>1?"pages "+c.result.pages.join(", "):"page "+c.result.page)+" · "+c.version,
    c.check+" · Illustrative only. Confirm details with SBI Life."].filter(Boolean);
}
function cardDate(c) {
  return new Date(c.created).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
}
function showProof(c) {
  currentCard=c;
  const r=c.result;
  modal("Proof card",`<article id="proof">
    <div class="row"><strong class="stamp">${icon("shield")} Saboot</strong><small>${cardDate(c)} · ${escapeHTML(c.id.slice(0,8))}</small></div>
    <p>${policy.name} · ${policy.uin}</p>
    <div class="summary"><span>${escapeHTML(r.status)} · ${escapeHTML(r.title)}</span><h2>${escapeHTML(r.value)}</h2></div>
    ${factList(c.facts)}
    ${proofLines(c).map(t=>`<p>${escapeHTML(t)}</p>`).join("")}
    <a class="link" target="_blank" rel="noopener" href="${policy.official}#page=${Number(r.page)}">Original policy ${icon("external")}</a>
    </article>
    <div class="buttons export">${action("download","Download PNG","download","primary")}${action("print","Print / Save PDF","file")}${action("copy","Copy text","cards","link")}</div>`);
}
function drawCards() {
  $("#cards").innerHTML=cards.length?`<div class="collection">${cards.map(c=>`<article class="panel pad">
    <div class="row"><h3>${escapeHTML(c.facts[0][1])}</h3><small>${cardDate(c)}</small></div>
    <div class="summary"><span>${escapeHTML(c.result.title)}</span><h2>${escapeHTML(c.result.value)}</h2>${escapeHTML(c.result.status)}</div>
    <p>${escapeHTML(c.facts[1].join(" · "))} · ${escapeHTML(c.facts[2]?.[1] || "Page "+c.result.page)}</p>
    <div class="row"><button class="link" data-open="${escapeHTML(c.id)}">View proof card ${icon("arrow")}</button>
    <button class="plain" data-delete="${escapeHTML(c.id)}" aria-label="Delete proof card">${icon("trash")}</button></div>
    </article>`).join("")}</div>`:`<div class="panel empty">${icon("cards")}<h2>No saved cards yet</h2><p>Create a proof card from a scenario to keep its inputs, result and policy references.</p>${action("edit","Open simulator","arrow","primary")}</div>`;
}
async function downloadCard() {
  const c=currentCard;
  await document.fonts.ready;
  const canvas=document.createElement("canvas");
  canvas.width=1240;
  canvas.height=3600;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#fff";
  ctx.fillRect(0,0,canvas.width,canvas.height);
  let y=100;
  function line(text,size,weight=500,color="#142640") {
    ctx.fillStyle=color;
    ctx.font=weight+" "+size+"px DM, sans-serif";
    let row="";
    for(const word of text.split(/\s+/)) {
      if(ctx.measureText(word).width>1080) {
        for(const char of word) {
          if(ctx.measureText(row+char).width>1080) {
            ctx.fillText(row,80,y);
            y+=size*1.4;
            row="";
          }
          row+=char;
        }
        row+=" ";
        continue;
      }
      if(ctx.measureText(row+word).width>1080) {
        ctx.fillText(row,80,y);
        row="";
        y+=size*1.4;
      }
      row+=word+" ";
    }
    ctx.fillText(row,80,y);
    y+=size*1.48;
  }
  line("Saboot   /   Proof card",42,750,"#2158e9");
  line(policy.name+"   ·   "+policy.uin+"   ·   "+cardDate(c)+"   ·   "+c.id.slice(0,8),26);
  y+=46;
  line(c.result.status+"   /   "+c.result.title,32);
  y+=25;
  line(c.result.value,62,700,"#164bd1");
  for(const [label,value] of c.facts) line(label+"   ·   "+value,30);
  for(const text of proofLines(c)) {
    y+=25;
    line(text,29,450);
  }
  y+=20;
  line(policy.official+"#page="+c.result.page,24,600,"#164bd1");
  const output=document.createElement("canvas");
  output.width=canvas.width;
  output.height=y+42;
  output.getContext("2d").drawImage(canvas,0,0);
  const link=document.createElement("a");
  link.download="Saboot-"+c.id.slice(0,8)+".png";
  link.href=output.toDataURL("image/png");
  link.click();
}
async function copyCard() {
  const c=currentCard;
  const text=["Saboot · "+policy.name+" · "+policy.uin,cardDate(c)+" · "+c.id.slice(0,8),
    c.result.status+" · "+c.result.title+" · "+c.result.value,...c.facts.map(pair=>pair.join(" · ")),...proofLines(c),
    policy.official+"#page="+c.result.page].join("\n");
  try {
    await navigator.clipboard.writeText(text);
    $('[data-action="copy"]').textContent="Copied";
  } catch {
    modal("Copy proof card",`<textarea rows="14" readonly>${escapeHTML(text)}</textarea>`);
    $("dialog textarea").select();
  }
}
const pages={
  ask:["Ask Saboot","Get a clause-backed explanation in English, Hindi or Hinglish."],
  simulator:["What-if simulator",shieldPlan?"See how life events could change your insurance cover.":savings?"Explore maturity benefits, borrowing limits and missed payments.":"Explore the waiting period and missed premium rules."],
  governance:["AI governance","Check an AI or adviser statement against your current scenario."],
  cards:["Proof cards","Saved for "+policy.label+" in this browser. Switch plans to see other cards."]
};
function route() {
  const key=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):"ask";
  if(dialog.open) dialog.close();
  for(const name of Object.keys(pages)) {
    $("#"+name).hidden=name!==key;
    const link=$('nav a[href="#'+name+'"]');
    if (name===key) link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  }
  const [title,subtitle]=pages[key];
  $("#title").textContent=title;
  $("#subtitle").textContent=subtitle;
  document.title="Saboot · "+title;
  if(key==="governance") governance();
  if(key==="cards") drawCards();
  window.scrollTo(0,0);
}
function changePage(name) {
  if(location.hash==="#"+name) route();
  else location.hash=name;
}
function reset() {
  state={...defaults};
  $(".out-actions").hidden=false;
  $("#assumptions").open=false;
  drawInputs();
}
const actions={
  compare:compareDates,
  swap:()=>{state=comparison(state).other;dialog.close();drawInputs();},
  library, comparePlans, evidence, reset, save:saveCard, print:()=>window.print(), download:downloadCard, copy:copyCard,
  close:()=>dialog.close(),
  review:()=>changePage("governance"),
  edit:()=>changePage("simulator"),
  correct:()=>{ $("#draft").value=evaluate(state).text; checkDraft(); },
  example:()=>{ $("#draft").value=exampleDraft(); checkDraft(); },
  help:()=>modal("About Saboot",`<p>Select an SBI Life product by UIN. Each plan has separate clauses, fictional scenarios and saved cards. Change an event, timing or plan option to see what affects the result.</p>
    <h3>What does the check cover?</h3><p>The rule engine checks common wording risks and only releases its own scenario text. It cannot interpret every sentence or approve claims.</p>
    <h3>Where does my data go?</h3><p>Online questions go to Amazon Bedrock. Avoid personal details. Simulation and adviser checks run locally. Cards stay in this browser until deleted or browser data is cleared.</p>${action("library","Open policy library","book")}`),
  remove:()=>{
    cards=cards.filter(c=>c.id!==currentCard.id);
    persist();
    dialog.close();
    drawCards();
  }
};
document.addEventListener("click",event=>{
  const button=event.target.closest("button");
  if (!button) return;
  const data=button.dataset;
  if (data.event) {
    state.event=data.event;
    $(".out-actions").hidden=false;
    drawInputs();
    $('[data-event="'+data.event+'"]').focus({preventScroll:true});
  } else if (data.open) showProof(cards.find(c=>c.id===data.open));
  else if (data.delete) {
    currentCard=cards.find(c=>c.id===data.delete);
    modal("Delete this proof card?",`<p>This removes the saved scenario from this browser.</p><div class="buttons">${action("close","Cancel","x")}${action("remove","Delete card","trash","primary")}</div>`);
  } else if (data.action) actions[data.action]();
});
window.addEventListener("hashchange",route);
window.addEventListener("storage",()=>{
  cards=loadCards();
  updateCount();
  if(location.hash==="#cards") drawCards();
});
drawInputs();
updateCount();
route();
