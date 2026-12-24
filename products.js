// Each version has its own Part C references and literal PDF extraction anchors.
// A tuple is [physical page, inclusive start, exclusive end].
const SabootProducts=(()=>{
  const docs="https://www.sbilife.co.in/documents/d/sbil/";
  function plan(uin,label,file,count,start,path,alias,topics,rate=0) {
    return {uin,label,name:"SBI Life – "+label,pdf:"assets/"+file+".pdf",count,start,
      official:docs+path,alias,topics,rate,version:"Saboot 1.2"};
  }
  function topic(title,ref,parts,copy,event) {
    return {title,ref,parts,copy,event,page:parts[0][0],pages:[...new Set(parts.map(p=>p[0]))]};
  }
  const grace=[
    "Monthly renewals have 15 days of grace, yearly and half-yearly 30. Cover continues during grace with applicable premium deductions on death. After grace, an unpaid renewal means reduced paid-up benefits if the first full policy year was paid. Otherwise the policy lapses.",
    "मासिक किस्त की मोहलत 15 दिन और वार्षिक या छमाही की 30 दिन है। इस दौरान कवर रहता है और मृत्यु लाभ से लागू प्रीमियम कटता है। मोहलत के बाद भी किस्त बकाया हो तो पहले पूरे वर्ष का प्रीमियम चुकाने पर घटे हुए लाभ जारी रहते हैं। वरना पॉलिसी लैप्स होती है।",
    "Monthly grace 15 din hai, yearly aur half-yearly 30 din. Grace mein cover rehta hai aur death benefit se applicable premium katta hai. Grace ke baad bhi unpaid ho toh pehla saal poora paid hone par reduced paid-up benefits milte hain, warna policy lapse hoti hai."
  ];
  const maturity=rate=>[
    "If the policy is in force and the insured survives to maturity, the maturity benefit is "+rate+"% of Total Premiums Paid. Exclude extra premiums and explicitly collected taxes. This percentage is not an annual return.",
    "सक्रिय पॉलिसी में बीमित के अवधि पूरी होने तक जीवित रहने पर कुल चुकाए गए प्रीमियम का "+rate+"% मिलता है। अतिरिक्त प्रीमियम और अलग से लिए गए कर शामिल नहीं हैं। यह सालाना रिटर्न नहीं है।",
    "Policy in force ho aur insured maturity tak zinda ho toh Total Premiums Paid ka "+rate+"% milta hai. Extra premium aur alag se liye taxes include nahi hote. Yeh annual return nahi hai."
  ];
  const revival=[
    "Request revival within five consecutive complete years of the first unpaid premium and before the term ends. Health evidence, overdue premiums and interest are required. Revival takes effect only on acceptance and written confirmation.",
    "पहले बकाया प्रीमियम से पाँच लगातार पूर्ण वर्षों के भीतर और अवधि समाप्त होने से पहले बहाली का अनुरोध दें। स्वास्थ्य का प्रमाण, बकाया प्रीमियम और ब्याज ज़रूरी हैं। लिखित स्वीकृति के बाद ही बहाली प्रभावी है।",
    "Pehle unpaid premium se 5 consecutive complete years ke andar aur term end se pehle revival maangein. Health proof, dues aur interest zaroori hain. Written acceptance ke baad hi revival effective hai."
  ];
  const rider=[
    "Available riders require a written request and an in-force base policy. Ask at inception or, for applicable riders, on a policy anniversary during the premium payment term. Separate rider terms apply.",
    "सक्रिय मूल पॉलिसी पर उपलब्ध राइडर के लिए लिखित अनुरोध दें। शुरुआत में या पात्र राइडर के लिए प्रीमियम भुगतान अवधि की वर्षगाँठ पर आवेदन करें। अलग शर्तें लागू हैं।",
    "Active base policy par available rider ke liye written request dein. Shuruat mein ya eligible rider ke liye premium payment term ki anniversary par apply karein. Rider ki alag terms hain."
  ];
  const shield=plan("111N150V01","Smart Shield Plus","smart-shield-plus",44,25,"policy-document-15",
    /(?:smart\s*shield\s*plus|स्मार्ट\s*शील्ड\s*प्लस)/g);
  shield.brochure=docs+"product-brochure-prospectus-15";
  const platina=plan("111N133V06","Smart Platina Plus","smart-platina-plus",76,25,
    "sbi-life-smart-platina-plus_v06_pol-doc_form-no-824_clean_-welcome-letter-cis-change-",/(?:smart\s*)?platina\s*plus|(?:स्मार्ट\s*)?प्ल[ेैा]?टिना\s*प्लस/g,{
    maturity:topic("Maturity benefit","3.1 · Part B §55",[[25,"3.1. If the Policy is in-force","4. Rider"],[22,"55. Total Premiums Paid","56. Underwriting"]],maturity(110),"maturity"),
    income:topic("Income options","5.1–5.1.1.4",[[25,"5.1. There are two",null],[26,"5.1.1. We will pay","POLICY TERMS"]],[
      "In force, income is paid at the end of each chosen interval during payout. Life Income stops on death. Guaranteed Income continues during the payout period after death. The option is fixed at inception. Request a frequency change once in writing within nine months of premium term expiry.",
      "सक्रिय पॉलिसी में हर चुने अंतराल के अंत में आय मिलती है। मृत्यु पर लाइफ़ इनकम रुकती है, गारंटीड इनकम भुगतान अवधि में जारी रहती है। शुरुआत का विकल्प स्थिर है। प्रीमियम अवधि के अंत से नौ महीने के भीतर एक बार लिखकर अंतराल बदल सकते हैं।",
      "Active policy mein payout interval ke end par income milti hai. Death par Life Income rukti hai, Guaranteed Income payout period tak chalti hai. Option shuru mein fix hai. Premium term end se 9 months ke andar ek baar written request se frequency badal sakte hain."
    ]),
    grace:topic("Grace and paid-up status","6–8.1.1",[[26,"6.1. You can pay","8.1.2."]],grace,"premium"),
    loan:topic("Policy loan","10.1–10.6",[[29,"10.1. You may apply","10.3."],[29,"10.5. We reserve","The nominal interest"]],[
      "After surrender value is acquired, you may apply for up to 50% of that value. SBI Life determines the amount and may defer granting a loan by up to six months. Interest applies.",
      "समर्पण मूल्य बनने पर उसके अधिकतम 50% तक ऋण के लिए आवेदन कर सकते हैं। राशि SBI Life तय करता है और ऋण देने में छह महीने तक की देरी हो सकती है। ब्याज लागू है।",
      "Surrender value banne par uske maximum 50% tak loan ke liye apply kar sakte hain. SBI Life amount decide karta hai aur loan 6 months tak defer kar sakta hai. Interest lagta hai."
    ],"loan"),
    revival:topic("Revival","9.1–9.8",[[28,"9.1. You can revive",null],[29,"9.5. You have to pay","9.6."],[29,"9.8. Revival","9.9."]],revival),
    rider:topic("Rider eligibility","4.1–4.2",[[25,"4.1. You are eligible","5. Guaranteed"]],rider)
  },110);
  const saral=plan("111N128V02","Saral Jeevan Bima","saral-jeevan-bima",40,23,
    "sbi-life-saral-jeevan-bima_v02_policy-document",/saral\s*j(?:ee|i)van\s*b(?:i|ee)ma|सरल\s*जीवन\s*बीमा/g,{
    waiting:topic("Waiting period","1.1–1.1.4 · Part B §49",[[23,"1.1. On death","1.1.1. In case"],[23,"1.1.3. On death","1.1.4. On death"],[23,"1.1.5. Premiums","1.1.6."],[21,"49. Waiting Period","The above definitions"]],[
      "The first 45 days from risk commencement have special rules. For an admissible non-accidental death in this period while in force, 100% of premiums paid excluding taxes and underwriting extras is payable instead of the death sum assured. Accidental death follows the death cover rules. This waiting period does not apply on revival.",
      "जोखिम शुरू होने के पहले 45 दिनों में सक्रिय पॉलिसी पर गैर-दुर्घटना मृत्यु का दावा स्वीकार होने पर मृत्यु बीमा राशि की जगह कर और अतिरिक्त अंडरराइटिंग शुल्क हटाकर चुकाए प्रीमियम का 100% मिलता है। दुर्घटना मृत्यु के अलग नियम हैं। बहाली पर यह प्रतीक्षा अवधि लागू नहीं होती।",
      "Risk start se pehle 45 din mein active policy par admissible non-accidental death ke liye death sum assured ki jagah taxes aur underwriting extra hata kar paid premiums ka 100% milta hai. Accident ke rules alag hain. Revival par waiting period nahi hai."
    ],"waiting"),
    maturity:topic("Maturity and survival","2.1, 3.1",[[24,"2. Survival Benefit","4. Grace"]],[
      "Saral Jeevan Bima has no survival or maturity benefit.","सरल जीवन बीमा में जीवित रहने या अवधि पूरी होने का लाभ नहीं है।","Saral Jeevan Bima mein survival ya maturity benefit nahi milta."
    ]),
    grace:topic("Renewal grace period","4.1–5.1",[[24,"4.1 This is applicable","6. Forfeiture"]],[
      "For regular and limited pay renewals, monthly grace is 15 days and yearly or half-yearly grace is 30. Cover continues during grace with premium deductions on admissible death claims. Unpaid policies lapse at expiry.",
      "नियमित और सीमित भुगतान के लिए मासिक मोहलत 15 दिन और वार्षिक या छमाही 30 दिन है। इस दौरान कवर रहता है और स्वीकार्य मृत्यु दावे में प्रीमियम कटता है। समय पर भुगतान न होने पर पॉलिसी लैप्स होती है।",
      "Regular aur limited pay renewals par monthly grace 15 din, yearly aur half-yearly 30 din hai. Grace mein cover rehta hai aur admissible death claim se premium deduct hota hai. Grace end tak unpaid ho toh policy lapse hoti hai."
    ],"premium"),
    loan:topic("Policy loan","8.1",[[25,"8.1. No loan","9. Issuance"]],[
      "No loan is available against Saral Jeevan Bima.","सरल जीवन बीमा के बदले ऋण उपलब्ध नहीं है।","Saral Jeevan Bima ke against loan nahi milta."
    ]),
    revival:topic("Revival of a lapsed policy","7.1–7.9",[[24,"7. Revival of lapsed","POLICY TERMS"],[25,"7.4. We may","7.6."],[25,"7.9. Revival","8. Policy Loan"]],revival),
    copy:topic("Physical policy copy","9.1–9.2",[[25,"9.1. If You wish","10. Policy Servicing"]],[
      "Apply for a physical copy. A duplicate physical copy costs ₹100 in printing charges plus stamp duty.",
      "छपी प्रति के लिए आवेदन दें। दूसरी प्रति के लिए ₹100 छपाई शुल्क और स्टाम्प शुल्क लगता है।",
      "Hard copy ke liye apply karein. Duplicate ke liye ₹100 printing charge aur stamp duty lagti hai."
    ])
  });
  const swadhan=plan("111N140V02","Smart Swadhan Supreme","smart-swadhan-supreme",41,23,
    "sbi-life-smart-swadhan-supreme-v02_policy-document",/(?:smart\s*)?swa?dhan\s*supreme|(?:स्मार्ट\s*)?स्वधन\s*सुप्रीम/g,{
    maturity:topic("Return of premium","3.1 · Part B §49",[[23,"3.1. If Your Base","4. Rider"],[19,"49. Total Premiums Paid","50. Underwriting"]],maturity(100),"maturity"),
    grace:topic("Grace and reduced paid-up status","5–7.1.1",[[23,"5.1. You can pay","7.1.2."]],grace,"premium"),
    loan:topic("Policy loan","9.1–9.4",[[25,"9.1. You may apply","25 90%"],[26,"9.3. The interest","The nominal interest"]],[
      "Apply during the policy term only after surrender value is acquired. The policy loan cannot exceed 50% of surrender value on the loan date. Interest applies.",
      "समर्पण मूल्य बनने पर ही पॉलिसी अवधि में आवेदन करें। ऋण लेने की तारीख के समर्पण मूल्य का अधिकतम 50% मिल सकता है। ब्याज लागू है।",
      "Policy term mein surrender value banne ke baad hi apply karein. Loan date ki surrender value ka maximum 50% loan ho sakta hai. Interest lagta hai."
    ],"loan"),
    revival:topic("Revival","8.1–8.8",[[25,"8.1. You can Revive","8.6."],[25,"8.8. Revival","8.9."]],revival),
    rider:topic("Adding riders","4.1–4.2",[[23,"4.1. You are eligible","POLICY TERMS"]],rider)
  },100);
  return Object.freeze(Object.fromEntries([shield,platina,saral,swadhan].map(p=>[p.uin,p])));
})();
if(typeof module!=="undefined") module.exports=SabootProducts;
