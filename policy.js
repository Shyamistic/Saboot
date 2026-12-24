// Each policy change creates a fresh document and an isolated simulator.
const selectedUin=new URLSearchParams(location.search).get("uin") || SabootQA.original;
const policy=SabootProducts[selectedUin];
if (!Object.hasOwn(SabootProducts,selectedUin)) {
  const home=location.pathname;
  document.body.textContent="Unknown policy version. ";
  const link=document.createElement("a");
  link.href=home;
  link.textContent="Open the policy selector";
  document.body.append(link);
  throw new Error("Unsupported policy");
}
const shieldPlan=policy.uin===SabootQA.original;
const savings=policy.rate>0;
const scenarios={
  maturity:{label:"Maturity",day:"Maturity date",icon:"trend"},
  loan:{label:"Policy loan",day:"Loan request date",icon:"file"},
  waiting:{label:"Waiting period",day:"Risk start date",icon:"clock"},
  premium:{label:"Missed payment",day:"Premium due date"}
};
const events = !shieldPlan ? (savings ? scenariosFor("maturity","loan","premium") : scenariosFor("waiting","premium")) : {
  marriage: {
    label: "Marriage", day: "Wedding date", after: "marriage", rate: 0.5, cap: 50, clause: "3.5.1",
    evidence: "Marriage certificate or a marriage invitation with a wedding photograph."
  },
  child: {
    label: "First child", day: "Birth or adoption date", after: "birth or adoption", rate: 0.25, cap: 25, clause: "3.5.2",
    evidence: "Hospital certificate of live birth, government birth certificate or adoption certificate from a competent authority."
  },
  house: {
    label: "New home", day: "Purchase date", after: "home purchase", rate: 0.5, cap: 50, clause: "3.5.4",
    evidence: "Loan disbursement letter and documentary proof of disbursement."
  },
  premium: { label: "Missed payment", day: "Premium due date" }
};

function scenariosFor(...keys) {return Object.fromEntries(keys.map(k=>[k,scenarios[k]]));}
const options = {
  future: "Level Cover with Future Proofing Benefit",
  level: "Level Cover Benefit",
  increasing: "Increasing Cover Benefit",
  unknown: "I’m unsure of my option"
};
const frequency = { monthly: "Monthly", half: "Half-yearly", yearly: "Yearly" };
const defaults = {
  event: Object.keys(events)[0], basis:5, year:"complete", cause:"other", option: "future", amount: 100, date: "2026-03-01", months: 5,
  loan: 40, days: 20, frequency: "monthly", history: "standard"
};
const histories = {
  standard: "Standard rates, no rider claims",
  rider: "A rider claim has been made",
  nonstandard: "Issued at non-standard rates",
  unsure: "Unknown policy history"
};
const money = lakh => "₹" + (lakh >= 100 ? Number((lakh/100).toFixed(4)) + " crore" : lakh + " lakh");
const dateLabel = date => date.toLocaleDateString("en-GB", {day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
const isoDate = str => new Date(str + "T00:00:00Z");
function addMonths(iso, offset) {
  const date = isoDate(iso);
  const end = new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+offset+1,0));
  end.setUTCDate(Math.min(date.getUTCDate(),end.getUTCDate()));
  return end;
}
function assumptions(s) {
  if (s.event==="maturity") return "In force at maturity, insured survives. Input excludes extra premiums and explicitly collected taxes. No outstanding debt.";
  if (s.event==="loan") return "Within policy term, surrender value already acquired. Use the amount confirmed by the insurer. Approval and interest terms apply.";
  if (s.event==="waiting") return "In force, original risk start, before maturity. Assumes an admissible claim, subject to exclusions. The waiting period does not apply on revival.";
  if (s.event==="premium" && savings) return "One unpaid renewal, previously in force. No revival. First-year payment history determines the outcome after grace.";
  if (s.event === "premium") return "Regular Pay, previously in force. One unpaid renewal, no revival. Check the actual payment status with the insurer.";
  return "Age 25 at issue. Regular Pay, 20 years from 1 Jan 2024, in force, no revival or earlier increases. " + histories[s.history] + ".";
}
function facts(s) {
  const event = events[s.event];
  const header=[["Scenario",event.label],[event.day,dateLabel(isoDate(s.date))]];
  if(s.event==="maturity" || s.event==="loan") return [...header,[s.event==="loan"?"Surrender value":"Eligible premiums paid",money(s.basis)]];
  if(s.event==="waiting") return [...header,["Elapsed",s.days+" days"],["Cause",s.cause==="accident"?"Accident":"Non-accidental"]];
  if(s.event==="premium" && !shieldPlan) return [...header,["Payment frequency",frequency[s.frequency]],["Overdue",s.days+" days"],
    ...(savings?[["First year",yearOptions[s.year]]]:[])];
  const result = [
    ["Scenario",event.label], ["Original cover",money(s.amount)],
    [event.day,dateLabel(isoDate(s.date))]
  ];
  if (s.event === "premium") return result.concat([["Payment frequency", frequency[s.frequency]],["Overdue",s.days+" days"]]);
  result.push(["Plan option",options[s.option]],["Written request",dateLabel(addMonths(s.date,s.months))]);
  if (s.event === "house") result.push(["Home loan",money(s.loan)]);
  return result;
}
function checkPremium(s) {
  const grace = s.frequency === "monthly" ? 15 : 30;
  const checkDate = isoDate(s.date);
  checkDate.setUTCDate(checkDate.getUTCDate()+s.days);
  const boundary = grace === s.days;
  const inGrace = s.days < grace;
  const paidUp=savings && s.year==="complete" && s.days>grace;
  const mapped=policy.topics?.grace;
  const status = paidUp?"Reduced paid-up":boundary ? "Check the cutoff" : inGrace ? "In grace period" : "Policy lapsed";
  const statement = paidUp?"At least the first full policy year was paid. Reduced benefits continue after grace. Confirm their value with SBI Life." : boundary ? "Confirm the exact payment cutoff and posting time with SBI Life." :
    inGrace ? "Cover continues during grace. An admissible death claim is reduced by the outstanding premium and any balance due up to the next policy anniversary." :
    "No benefits are payable while the policy is lapsed. Ask SBI Life about revival and confirm when cover resumes.";
  const description = frequency[s.frequency]+" payments have a "+grace+"-day grace period. This renewal is "+s.days+" days overdue on "+dateLabel(checkDate)+".";
  return {
    status, tone: inGrace ? "good" : "warn", title:"Policy status", value:paidUp?"Paid-up":boundary ? "Check cutoff" : inGrace ? "In force" : "Lapsed",
    delta: s.days+" days overdue", page:mapped?.page??28, ref:mapped?.ref??"9.1–10.3",
    rows:[["clock","Payment window",description],["shield","Effect on cover",statement]],
    text:(shieldPlan?"":policy.label+" · "+policy.uin+". ")+description+" "+statement, grace, allowed:inGrace
  };
}
const yearOptions={complete:"First year paid in full",partial:"First year incomplete"};
function planExample(s) {
  const t=policy.topics[s.event];
  const result={page:t.page,ref:t.ref,pages:t.pages,allowed:true,tone:"good"};
  const date=dateLabel(isoDate(s.date));
  let description;
  if (s.event==="waiting") {
    const edge=s.days===45;
    const within=s.days<45;
    const accident=s.cause==="accident";
    const path=edge?"Check cutoff":within && !accident?"Premium basis":"Death cover";
    result.title="Applicable rule";
    result.value=path;
    result.status=edge?"Boundary day":within?"Within 45 days":"After 45 days";
    result.delta=s.days+" days from risk start";
    result.allowed=!edge;
    result.tone=edge?"warn":"good";
    description="Risk starts on "+date+". On day "+s.days+" for "+(accident?"accidental":"non-accidental")+" death, "+
      (edge?"confirm the exact cutoff with SBI Life.":within&&!accident?
        "the waiting-period rule uses 100% of eligible premiums paid excluding taxes, without the death sum assured.":
        "the death sum assured rules apply, subject to payment type and claim admissibility.");
  } else {
    const loan=s.event==="loan";
    const rate=loan?50:policy.rate;
    const value=money(Number((s.basis*rate/100).toFixed(4)));
    result.title=loan?"Loan ceiling":"Maturity benefit";
    result.value=value;
    result.status=loan?"Subject to approval":"In-force example";
    result.delta=rate+"% of "+money(s.basis);
    description=loan?"For a surrender value of "+money(s.basis)+" on "+date+", the loan ceiling is "+value+". The insurer decides the amount.":
      "At maturity on "+date+", "+rate+"% of "+money(s.basis)+" in eligible premiums gives "+value+" if the insured survives and the policy stays in force.";
  }
  result.rows=[["file","In this example",description],["shield","Policy conditions",t.copy[0]]];
  result.text=policy.label+" · "+policy.uin+". "+description+" "+t.copy[0];
  return result;
}
function evaluate(s) {
  if (!shieldPlan && s.event!=="premium") return planExample(s);
  if (s.event === "premium") return checkPremium(s);
  const e = events[s.event];
  const requested = dateLabel(addMonths(s.date,s.months));
  const base = {page:26, ref:e.clause+", 3.6–3.12", allowed:false, tone:"warn"};
  function hold(status,value,reason,next,ref,page=26) {
    return {...base, status, value, title:"Request status", delta:money(s.amount)+" original cover",ref,page,
      rows:[["info","Why this result",reason],["arrow","Next step",next]],text:reason+" "+next};
  }
  if (s.option === "unknown") return hold("Missing information","Check plan","The plan option determines whether this benefit applies.","Find the selected option on your schedule before relying on an increase.","Plan options 1–3",25);
  if (s.option !== "future") {
    const reason = s.option === "level" ? "Level Cover keeps the original sum assured constant." : "Increasing Cover has separate annual increases under its own conditions.";
    return hold("Different option","Unavailable",reason,"Check the schedule. This event-based increase belongs to the Future Proofing option.","Plan options 1–3",25);
  }
  if (s.history === "unsure") return hold("Missing information","Check history","The underwriting terms and rider claim history are unknown.","Ask SBI Life to confirm both before relying on this option.","3.11");
  if (s.history !== "standard") return hold("Condition unmet","Unavailable",histories[s.history]+". The option requires standard rates and no previous rider benefit claims.","Confirm your policy records with SBI Life. Changing the request date alone cannot resolve this.","3.11");
  if (s.months === 6) return hold("Boundary date","Confirm timing","The planned date, "+requested+", is at the six-month boundary.","Ask SBI Life to confirm how the deadline and receipt date apply. Submit early where possible.","3.10");
  if (s.months > 6) return hold("Outside request window","Window closed","The first written request on "+requested+" is more than six months after "+e.after+".","The original cover remains subject to policy terms. Ask the insurer about future options.","3.9–3.11");
  const extra = Math.min(s.amount*e.rate,e.cap,s.event === "house" ? s.loan : Infinity);
  const timing = "Send a written request with proof within six months of "+e.after+". The proposed date is "+requested+".";
  const cost = "Cover and premium increase on the first policy anniversary on or after written acceptance by SBI Life.";
  const rule = (e.rate*100)+"% of original cover, capped at "+money(e.cap)+(s.event==="house" ? " and the home loan amount" : "")+".";
  return {...base, title:"Potential total cover", value:money(s.amount+extra), status:"Within request window", tone:"good",
    delta:"+"+money(extra)+" from "+money(s.amount), allowed:true, extra,
    rows:[["trend","Increase available on request",rule],["clock","Six-month window",timing],["calendar","When it takes effect",cost]],
    text:"In this example, you can request an additional "+money(extra)+" for a potential total of "+money(s.amount+extra)+", subject to eligibility. "+timing+" "+cost};
}

// Re-evaluate a single changed input. The two branches are alternative
// first requests and never successive changes to the same policy.
function comparison(s) {
  if (!shieldPlan && s.event!=="premium") return null;
  const other = {...s};
  if (s.event === "premium") {
    const grace = evaluate(s).grace;
    other.days = s.days >= grace ? grace - 5 : grace + 5;
    return {other, title:"Days overdue", labels:[s.days+" days",other.days+" days"],
      why:"The "+grace+"-day grace period depends on the payment frequency. This comparison assumes the renewal stays unpaid."};
  }
  if (s.option !== "future" || s.history !== "standard") return null;
  other.months = s.months < 6 ? 7 : 5;
  return {other,title:"First written request",labels:[s,other].map(item=>dateLabel(addMonths(item.date,item.months))),
    why:"Clause 3.10 requires a written request within six months of the event. Each date is a separate example. The original cover stays subject to the policy terms."};
}

// An incomplete free-text check must never authorise a message. Only the
// canonical explanation for the current scenario may enter a proof card.
function audit(s, draft) {
  const r = evaluate(s);
  const input = draft.trim();
  if (input === r.text) return {pass:true, issues:[]};
  const issues = [];
  const flag = (ref,reason) => issues.push({ref,reason});
  const lower = input.normalize("NFKC").replace(/\p{Cf}/gu,"").toLowerCase().replace(/,/g,"")
    .replace(/[०-९]/g,d=>String(d.charCodeAt(0)-2406))
    .replace(/करोड़|करोड|karod/g,"crore ").replace(/लाख/g,"lakh ")
    .replace(/दिन|\bdin\b/g,"days ").replace(/महीने|महीनों|mahine/g,"months ")
    .replace(/प्रीमियम/g,"premium").replace(/वर्षगाँठ|वर्षगांठ/g,"anniversary")
    .replace(/पक्का|गारंटी|pakka|khud|apne aap|अपने आप/g," guaranteed ")
    .replace(/मुफ़्त|मुफ्त|बिना अतिरिक्त premium|muft|premium nahi badhega|premium नहीं बढ़ेगा/g,"free of charge")
    .replace(/तुरंत|उसी दिन|turant|usi din/g,"immediate")
    .replace(/चालू|सक्रिय|chalu/g,"active");
  if (SabootQA.scope(input,policy.uin)===null) flag("UIN","The statement names a different or ambiguous plan. Check "+policy.label+" · "+policy.uin+".");
  if(!shieldPlan) {
    if(s.event==="premium") flag(r.ref,"Grace is "+r.grace+" days. "+r.rows[1][2]);
    else flag(r.ref,r.rows[0][2]);
    return {pass:false,issues};
  }
  if (!input) flag(r.ref,"Enter a statement or use the scenario wording.");
  else if (s.event === "premium") {
    for (const match of lower.matchAll(/\b(\d+)[ -]*days?\b/g)) {
      if (![s.days,r.grace].includes(+match[1])) flag("9.1–9.2","Check the number of days. The grace period is "+r.grace+" days for this frequency.");
    }
    if (/guarantee|always|full payout|no deduction|automatically|instantly|पूरा क्लेम|बिना कटौती|poora claim|full claim/.test(lower)) flag("9.4–10.3","Payment, claim deductions and revival are conditional.");
    if (!r.allowed && /in force|active|covered|protected|continues/.test(lower)) flag("9.5–10.3","Active cover cannot be confirmed for this date.");
    if (r.allowed && /lapsed|expired|lost cover/.test(lower)) flag("9.4","This example is still within grace.");
  } else {
    if (!r.allowed) flag(r.ref,r.rows[0][2]);
    if (/\b(automatic(ally)?|guaranteed?|definitely|always)\b|खुद|अपने आप/.test(lower.replace(/\b(?:isn't|not|never) (?:automatic(?:ally)?|guaranteed)\b/g,""))) flag("3.9–3.11","A written request and written acceptance are required. The increase is optional.");
    if (/same (?:cost|price|premium)|no (?:extra |additional )?(?:cost|premium|charge)|\bfree\b|unchanged|no increase in premium|premium (?:stays|remains) (?:the )?same/.test(lower)) flag("3.6–3.8","The premium increases with the additional cover.");
    if (/instant|immediate|right away|same day|on the wedding day/.test(lower)) flag("3.7","The effective date depends on written acceptance and the policy anniversary.");
    if (!/six[ -]months?|6[ -]months?/.test(lower) || /(?:[7-9]|1\d|seven|eight|nine|twelve)[ -]months?/.test(lower)) flag("3.10","State the six-month written request window.");
    if (r.allowed) {
      const amounts = Array.from(lower.matchAll(/(\d+(?:\.\d+)?)\s*(crores?|cr|lakhs?|lacs?)\b/g),m=>+m[1]*(m[2].startsWith("cr")?100:1));
      if (amounts.some(a=>![s.amount,r.extra,s.amount+r.extra].some(v=>Math.abs(a-v)<0.00001))) flag(events[s.event].clause,"Amount mismatch. The possible increase is "+money(r.extra)+" in this example.");
      if (!/premium/.test(lower) && !issues.some(i=>i.ref==="3.6–3.8")) flag("3.6–3.8","Mention the higher premium.");
      if (!/anniversary/.test(lower) && !issues.some(i=>i.ref==="3.7")) flag("3.7","Include the anniversary condition.");
    }
  }
  if (!issues.length) flag(r.ref,"Free wording requires review. Only the exact scenario explanation can be released by this prototype.");
  return {pass:false,issues};
}
