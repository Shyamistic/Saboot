const WordingUI=(()=>{
  let pages;
  async function verify(question,compare,full,result){
    const api=SabootWording;
    const scope=api.scope(question,policy.uin,compare,full);
    const error=new Error("The passage failed the local policy check. Please open the original PDF.");
    if(!scope||!Array.isArray(result.cells))throw error;
    if(!pages){
      const response=await fetch("/api/wording",{signal:AbortSignal.timeout(9000)});
      if(!response.ok)throw error;
      const library=await response.json();
      for(const [id,pin] of Object.entries(api.pins)){
        const bytes=new TextEncoder().encode(JSON.stringify(library[id]));
        const hash=await crypto.subtle.digest("SHA-256",bytes);
        if(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("")!==pin)throw error;
      }
      pages=library;
    }
    const clean=api.release(api.shortlist(scope,pages),result.cells.map(c=>({uin:c?.uin,id:c?.missing?"none":c?.id})));
    if(!clean||JSON.stringify(clean)!==JSON.stringify(result))throw error;
    return clean;
  }
  function show(q,language,result){
    const ix=SabootQA.languages.indexOf(SabootQA.locale(q,language));
    const intro=["Exact wording from the selected policy documents","चुनी हुई पॉलिसी के मूल अंग्रेज़ी अंश","Chuni hui policy ki original English wording"][ix];
    const gap=["No verified passage found. Check the PDF or ask SBI Life.","प्रमाणित अंश नहीं मिला। PDF देखें या SBI Life से पूछें।","Verified passage nahi mila. PDF dekhein ya SBI Life se poochhein."][ix];
    const solo=result.cells.length===1&&result.cells[0].uin===policy.uin;
    const cell=result.cells[0];
    if(solo)last={source:"Nova + verified PDF",result:{...cell,wording:true,lang:SabootQA.languages[ix],
      title:cell.ref+" · p. "+cell.page,text:cell.excerpt,pages:[cell.page]}};
    const block=(c,portable)=>{
      const p=SabootQA.products[c.uin];
      return '<article class="passage"><h3>'+escapeHTML(p.label)+'</h3><small>UIN '+c.uin+'</small>'+
        (c.missing?'<p>'+gap+'</p>':'<p class="source-ref">'+c.ref+' · PDF p. '+c.page+'</p><blockquote lang="en">'+
          escapeHTML(c.excerpt)+'</blockquote><a class="link" target="_blank" rel="noopener" href="'+
          (portable?p.official:p.pdf)+'#page='+c.page+'">Open page '+c.page+' ↗</a>')+'</article>';
    };
    const note="Quoted text only. Review the surrounding conditions and schedule. A missing passage does not establish an exclusion.";
    answerPane.innerHTML='<div class="bubble">'+escapeHTML(q)+'</div><span class="badge good">'+icon("check")+intro+'</span>'+
      result.cells.map(c=>block(c,false)).join("")+'<p class="note">'+note+'</p><div class="buttons">'+
      (solo?action("proofAnswer","Save proof card","cards"):"")+action("saveWording","Download evidence","download","link")+action("restart","Start over","reset","link")+'</div>';
    sources.innerHTML='<h2>Full policy search</h2><p class="wording">Amazon Nova selected passages from the policy text. Saboot matched each quote to its PDF page.</p><hr><h3>Evidence checks</h3>'+
      result.cells.filter(c=>!c.missing).map(c=>'<p class="checkline">'+icon("check")+c.uin+' · '+c.ref+' · p. '+c.page+'</p>').join("")+
      '<p class="note">Each document’s text fingerprint matches the stored version. Check the original for definitions and exceptions.</p>';
    actions.saveWording=()=>{
      const html='<!doctype html><meta charset="utf-8"><title>Saboot evidence</title><style>body{font:18px/1.6 system-ui;color:#13294c;margin:6% auto;max-width:760px;padding:20px}article{break-inside:avoid;border-top:1px solid #abc;margin-top:32px}blockquote{margin:14px 0}</style><h1>Saboot</h1><p>'+intro+'</p>'+
        result.cells.map(c=>block(c,true)).join("")+'<p>'+note+'</p>';
      const a=document.createElement("a");
      a.href=URL.createObjectURL(new Blob([html],{type:"text/html;charset=utf-8"}));
      a.download="Saboot-policy-excerpts.html";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    };
  }
  return {verify,show};
})();
