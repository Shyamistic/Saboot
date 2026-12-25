// The comparison sheet and Ask screen share exactly the same evidence reader.
const reader=(()=>{
  const x=SabootExplore;
  const esc=escapeHTML;
  const quote=(uin,id)=>SabootQuotes[uin][id];
  const strings={
    en:["No verified clause mapped here. This does not establish that a benefit is absent.","Read policy wording","Evidence verified","View PDF"],
    hi:["यहाँ धारा की पुष्टि नहीं हुई। इससे लाभ का न होना साबित नहीं होता।","मूल धारा पढ़ें","प्रमाण सत्यापित","PDF देखें"],
    mix:["Is topic ka clause verify nahi hua. Isse benefit absent hona prove nahi hota.","Policy wording padhein","Evidence verified","PDF dekhein"]
  };
  let sheet=null,reply=null;
  const local=(question,language,request)=>x.build(question,language,request,quote);
  function cellHTML(cell,id,lang,portable=false) {
    const p=SabootProducts[cell.uin];
    const [gap,read,,view]=strings[lang];
    const heading=`<div class="citation-head"><strong>${esc(p.label)}</strong><small>${p.uin}</small></div>`;
    if(cell.missing) return `<article class="policy-cell gap">${heading}<p>${gap}</p></article>`;
    const parts=SabootQA.catalogue(p.uin)[id].parts;
    const fragments=cell.excerpt.split(" […] ");
    const sources=fragments.map((fragment,i)=>{
      const page=parts[i][0];
      const url=(portable?p.official:p.pdf)+"#page="+page;
      return `<blockquote lang="en">${esc(fragment)}<br><a class="link" href="${url}" target="_blank" rel="noopener">${view} · p. ${page} ↗</a></blockquote>`;
    }).join("");
    return `<article class="policy-cell">${heading}
      ${cell.lead?`<div class="calc">${esc(cell.lead)}</div>`:""}
      <p>${esc(cell.text)}</p><small>Part C · ${esc(cell.ref)} · p. ${cell.pages.join(", ")}</small>
      <details ${portable?"open":""}><summary>${read}</summary>${sources}</details></article>`;
  }
  function report(result,portable=false) {
    return result.rows.map(row=>`<section class="study-row">
      <h3>${esc(row.label)}</h3>
      <div class="study-columns ${row.cells.length===1?"single":""}">
        ${row.cells.map(cell=>cellHTML(cell,row.id,result.lang,portable)).join("")}
      </div></section>`).join("");
  }
  function exportHTML(result) {
    if(!result)return;
    const html=`<!doctype html><html lang="${result.lang==="hi"?"hi":"en"}"><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1"><title>Saboot · Policy evidence</title>
      <style>body{font:16px/1.55 system-ui;color:#13264b;max-width:860px;margin:4vw auto;padding:16px}h1,.calc,a{color:#184dc0}article{border-top:1px solid #cddaf3;padding:15px 0}small{display:block;color:#50658a}blockquote{border-left:3px solid #99b4ee;padding-left:14px;margin:12px 0;font-size:14px}h3{background:#edf3ff;padding:10px}.calc{font-weight:bold;margin-top:12px}@media print{h3,strong{break-after:avoid}blockquote{break-inside:avoid}}</style>
      <h1>Saboot · Policy evidence</h1><p>SBI Life · ${new Date().toISOString().slice(0,10)} · ${policy.version}</p>
      <p>Illustrative rules for the listed versions. Check your schedule and confirm individual entitlements with SBI Life.</p>
      ${report(result,true)}</html>`;
    const link=document.createElement("a");
    const url=URL.createObjectURL(new Blob([html],{type:"text/html;charset=utf-8"}));
    link.href=url; link.download="Saboot-evidence.html"; link.click();
    setTimeout(()=>URL.revokeObjectURL(url),4000);
  }
  function show(input,result) {
    reply=result;
    last=null;
    const valid=result.rows.flatMap(r=>r.cells).filter(c=>!c.missing);
    $("#ask").classList.add("studying");
    answerPane.innerHTML=`<div class="bubble">${esc(input)}</div>
      <div class="row"><span class="badge good">${icon("check")}${strings[result.lang][2]} · ${valid.length}</span>
      <span class="note">${result.source==="nova"?"Nova topic check":"Local guide"} · ${result.uins.length} ${result.uins.length===1?"policy":"policies"}</span></div>
      <div class="reply" lang="${result.lang==="hi"?"hi":"en"}">${report(result)}</div>
      <p class="note">Each rule applies to its own policy and conditions. Figures are illustrations. Ask SBI Life before acting.</p>
      <div class="buttons">${action("saveReport","Download evidence","download","primary")}
      ${action("comparePlans","Compare policies","sliders","link")}${action("restart","Start over","reset","link")}</div>`;
    answerPane.scrollIntoView({block:"start"});
  }
  function compose(){
    const selected=sel=>Array.from(dialog.querySelectorAll(sel+":checked"),el=>el.value);
    const uins=selected("[name=includePlan]"),ids=selected("[name=includeTopic]");
    const valid=uins.length>=2 && ids.length>=1 && ids.length<=5;
    $("#study-ask").disabled=busy||uins.length<2;
    $("#study-download").disabled=!valid;
    sheet=valid?local("",$("#study-lang").value,{uins,ids}):null;
    $("#study-results").innerHTML=valid?report(sheet):'<p class="wording">Choose at least two policies and one to five topics.</p>';
  }
  function open() {
    const topics=Object.keys(x.labels);
    const initial=reply?.uins.length>1?reply.uins:x.all;
    const keys=reply?.rows.map(row=>row.id)||["maturity","loan"];
    const chips=(names,selected,type,label)=>names.map(item=>`<label class="chip">
      <input type="checkbox" name="${type}" value="${item}" ${selected.includes(item)?"checked":""}><span>${label(item)}</span></label>`).join("");
    modal("Compare policies",`<div id="study">
      <div class="row"><strong>Policies</strong><select id="study-lang" aria-label="Comparison language"><option value="en">English</option><option value="hi">हिन्दी</option><option value="mix">Hinglish</option></select></div>
      <div class="chips plans">${chips(x.all,initial,"includePlan",u=>SabootProducts[u].label)}</div>
      <strong>Topics · up to five</strong>
      <div class="chips">${chips(topics.slice(0,8),keys,"includeTopic",id=>x.labels[id][0])}</div>
      <details class="more-topics" ${keys.some(k=>topics.indexOf(k)>=8)?"open":""}><summary>More topics</summary>
      <div class="chips">${chips(topics.slice(8),keys,"includeTopic",id=>x.labels[id][0])}</div></details>
      <form id="study-form">
        <label for="study-q">Ask about the selected policies</label>
        <div class="study-input"><input id="study-q" maxlength="450" autocomplete="off" required placeholder="What if I miss a premium and need revival?">
        <button class="primary" id="study-ask" type="submit">Ask Saboot ${icon("arrow")}</button></div>
        <p class="note">Your question sets the topics. Leave out personal details.</p>
      </form>
      <div class="row"><strong>Policy wording</strong><button class="link" id="study-download">${icon("download")} Download evidence</button></div>
      <div id="study-results" aria-live="polite"></div></div>`);
    const select=$("#study-lang");
    select.value=reply?.lang||($("#locale").value==="auto"?"en":$("#locale").value);
    $("#study").onchange=compose;
    $("#study-download").onclick=()=>exportHTML(sheet);
    $("#study-form").onsubmit=e=>{
      e.preventDefault();
      const q=$("#study-q").value.trim();
      const uins=Array.from(dialog.querySelectorAll("[name=includePlan]:checked"),el=>el.value);
      if(!q||busy||uins.length<2)return;
      $("#locale").value=select.value;
      dialog.close();
      question.value=q;
      submitQuestion(q,uins);
    };
    compose();
  }
  function reset(){reply=null;$("#ask").classList.remove("studying");}
  return {open,show,reset,local,save:()=>exportHTML(reply)};
})();
