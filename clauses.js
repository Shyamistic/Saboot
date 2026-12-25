// Each excerpt uses a physical page, inclusive opening text and exclusive ending.
// Shared translations are used only where the cited versions have the same rule.
const SabootClauses=(()=>{
  const ids=["111N150V01","111N133V06","111N128V02","111N140V02"];
  const catalogues=Object.fromEntries(ids.map(id=>[id,{}]));
  function add(i,id,title,ref,parts,copy) {
    const pages=[...new Set(parts.map(p=>p[0]))];
    catalogues[ids[i]][id]={title,ref,parts,page:pages[0],pages,copy};
  }
  const free=[
    "Review the policy within 30 days of receiving it, including electronic delivery. Write to SBI Life with your reasons. With no claim made, the refund deducts risk premium for time covered, medical examination costs if any and stamp duty. Free-look cancellation cannot be reversed by revival.",
    "दस्तावेज़ मिलने से 30 दिनों के भीतर कारण लिखकर SBI Life को दें। ईमेल से मिली पॉलिसी पर भी यह अवधि लागू है। दावा न किया हो तो कवर अवधि का जोखिम प्रीमियम, जाँच खर्च और स्टाम्प शुल्क कटकर राशि लौटती है। रद्द पॉलिसी बहाल नहीं होती।",
    "Document milne se 30 din ke andar reasons likh kar SBI Life ko dein. Electronic delivery bhi count hoti hai. Claim na hua ho toh cover ka risk premium, medical costs aur stamp duty kaat kar refund milta hai. Free-look cancellation ke baad revival nahi hota."
  ];
  const nominee=[
    "For your own life cover you can name or change nominees. Send a written request with full details and register the change with SBI Life. For a minor nominee, you may appoint someone competent to contract to receive payment during the minority.",
    "अपने जीवन बीमा में नॉमिनी बदलने के लिए पूरी जानकारी सहित लिखित अनुरोध भेजें और बदलाव दर्ज कराएँ। नाबालिग नॉमिनी के लिए राशि लेने हेतु अनुबंध करने में सक्षम व्यक्ति नियुक्त कर सकते हैं।",
    "Apne life cover mein nominee badalne ke liye full details ke saath written request bhejein aur change register karayein. Minor nominee ke liye contract karne mein saksham appointee rakh sakte hain."
  ];
  const papers=[
    "Notify SBI Life promptly with the policy number, cause and date of death. Prepare the policy document, death certificate, claimant KYC, bank proof and claim forms. Hospital or police records and further evidence may be required.",
    "SBI Life को पॉलिसी नंबर, मृत्यु का कारण और तारीख जल्द बताएँ। पॉलिसी, मृत्यु प्रमाणपत्र, दावेदार की केवाईसी, बैंक प्रमाण और दावा फ़ॉर्म तैयार रखें। अस्पताल, पुलिस या अन्य दस्तावेज़ भी माँगे जा सकते हैं।",
    "SBI Life ko policy number, death ki date aur cause jald batayein. Policy, death certificate, claimant KYC, bank proof aur claim forms taiyaar rakhein. Hospital, police ya extra records maange ja sakte hain."
  ];
  const timing=[
    "File as soon as possible after the event. Delay can affect settlement. The clause does not promise a settlement date.",
    "घटना के बाद जितनी जल्दी हो सके दावा करें। देरी से निपटारा प्रभावित हो सकता है। इस धारा में निपटारे की तारीख तय नहीं है।",
    "Event ke baad jald se jald claim file karein. Delay se settlement affect ho sakta hai. Is clause mein settlement date fix nahi hai."
  ];
  const savingsExit=[
    "An in-force or paid-up policy may be surrendered after one full year’s premiums. Special surrender value can apply after that year is complete. Guaranteed surrender value needs at least two consecutive years’ premiums. The higher applicable value is paid and the policy ends.",
    "एक पूरे वर्ष का प्रीमियम भरने पर सक्रिय या पेड-अप पॉलिसी सरेंडर कर सकते हैं। वर्ष पूरा होने पर विशेष मूल्य लागू हो सकता है। गारंटीकृत मूल्य के लिए लगातार दो वर्षों का प्रीमियम चाहिए। लागू मूल्यों में बड़ी राशि मिलने पर पॉलिसी समाप्त होती है।",
    "Ek full year ka premium bharne par active ya paid-up policy surrender kar sakte hain. Year poora hone par special value lag sakti hai. Guaranteed value ke liye lagataar 2 saal ka premium chahiye. Higher applicable value milne par policy khatam hoti hai."
  ];
  for(let i=0;i<4;i++) {
    const saral=i===2;
    const n=[25,24,23,22][i];
    const first=[24,23,22,21][i];
    const g=[32,33,28,29][i];
    const days=["14 days","15 days","14 working days","15 days"][i];
    const number=i===0||saral?14:15;
    const mail=i===0?"info@sbilife.co.in":"wecare@sbilife.co.in";
    add(i,"freeLook","Free-look cancellation","Free look §1.1–1.4",[
      [[32,32,27,28][i],saral?"1.1 You have a Free Look":"1.1. You have "+(i===0?"a":"the")+" Free Look",saral?"2. Policy Cancellation":"2. Surrender"]
    ],free);
    add(i,"nomination","Nominee changes","Nomination "+(saral?"§4":"§4.1–4.5"),saral?
      [[23,"Nomination by the holder","II. CONDITIONS"]]:[[n,"4.1. If You are the Policyholder","4.6. For complete"]],saral?[
      "Submit notice of nomination or a change to the servicing office for registration under Section 39. Registration is not an opinion on legal validity.",
      "धारा 39 के तहत नॉमिनी या उसमें बदलाव की सूचना पंजीकरण के लिए सेवा कार्यालय को दें। पंजीकरण कानूनी वैधता की पुष्टि नहीं है।",
      "Section 39 ke tahat nomination ya change ki notice servicing office mein register karayein. Registration legal validity ki confirmation nahi hai."
    ]:nominee);
    add(i,"assignment","Policy assignment",saral?"Assignment §3":"Nomination §4.4",saral?
      [[29,"3. Assignment Assignment","4. Governing"]]:[[n,"4.4. An ","4.5. Your nomination"]],saral?[
      "Assignment is allowed under Section 38. Submit the notice to the servicing office for registration.",
      "धारा 38 के तहत अधिकार हस्तांतरण संभव है। सूचना पंजीकरण के लिए सेवा कार्यालय को दें।",
      "Section 38 mein assignment allowed hai. Notice servicing office mein registration ke liye dein."
    ]:[
      "Assignment or transfer under Section 38 generally cancels the nomination. Section 39 has exceptions. Check the particular transfer with SBI Life.",
      "धारा 38 के तहत हस्तांतरण से आम तौर पर नामांकन रद्द होता है। धारा 39 में अपवाद हैं। अपना मामला SBI Life से जाँचें।",
      "Section 38 ka assignment ya transfer aam taur par nomination cancel karta hai. Section 39 mein exceptions hain. SBI Life se details check karein."
    ]);
    add(i,"complaint","Complaint escalation","Grievance redressal §§1–4",[
      [g,"1. If You have any query",i===0?"Head – Client Relationship":"Grievance Redressal Officer"]
    ],[
      "Contact an SBI Life office or "+mail+". If dissatisfied or unanswered within "+days+", escalate in writing using the address in clause 4. This is an escalation threshold, not a settlement deadline.",
      "SBI Life कार्यालय या "+mail+" पर संपर्क करें। असंतोष हो या "+number+(saral?" कार्य":"")+" दिनों में जवाब न मिले तो धारा 4 के पते पर लिखें। यह शिकायत आगे भेजने की अवधि है।",
      "SBI Life office ya "+mail+" par contact karein. Satisfied na hon ya "+days+" mein reply na aaye toh clause 4 ke address par likhein. Yeh escalation ka time hai."
    ]);
    add(i,"disclosure","Incorrect or missing information","Non-disclosure "+(saral?"§2.1–2.4":"§2.1–2.2"),[[first,"2.1. We have issued","3. Misstatement of Age"]],[
      "False or inaccurate information, withholding material facts or fraud can lead to cancellation under Section 45. Ask SBI Life to record corrections and confirm the effect on your policy.",
      "गलत जानकारी, महत्वपूर्ण तथ्य छिपाने या धोखाधड़ी से धारा 45 के तहत पॉलिसी रद्द हो सकती है। सुधार दर्ज कराने और असर जानने के लिए SBI Life से संपर्क करें।",
      "Galat information, material facts chhupane ya fraud se Section 45 ke tahat policy cancel ho sakti hai. Correction aur uska effect SBI Life se confirm karein."
    ]);
    add(i,"ageError","Incorrect age","Misstatement of age §3",[[first,"3. Misstatement of Age",saral?"c. If not eligible":i===3?null:"3.3. If not eligible"]],[
      "SBI Life checks eligibility at policy commencement using the correct age. If eligible, premium or benefits are revised as applicable. Confirm any revised terms before relying on the cover.",
      "सही उम्र के आधार पर पॉलिसी शुरू होने के समय की पात्रता जाँची जाती है। पात्र होने पर प्रीमियम या लाभ बदल सकते हैं। नई शर्तें जाँचें।",
      "Sahi age se policy start ki eligibility check hoti hai. Eligible hone par premium ya benefits revise ho sakte hain. Nayi terms confirm karein."
    ]);
    if(i===1||i===3) {
      const a=i===1?"8":"7", f=i===1?"1.7":"1.6";
      const exit=i===1?27:24;
      add(i,"surrender","Surrender value",a+".2.1–"+a+".2.5",[[exit,a+".2.1. You may Surrender",i===1?"The GSV factors":a+".2.4.3."],
        [exit+1,a+".2.5.1. The Special",a+".2.5.3."]],savingsExit);
      add(i,"frequency","Premium frequency",f+"–"+f+".3",[[first,f+". The Premium Frequency",f+".4."]],[
        "Write at least one month in advance. Changes take effect only on a policy anniversary, subject to minimum premium and availability of the requested mode.",
        "कम से कम एक महीने पहले लिखकर दें। बदलाव केवल पॉलिसी वर्षगाँठ पर, न्यूनतम प्रीमियम और विकल्प की उपलब्धता के अनुसार होता है।",
        "Policy anniversary se minimum ek mahina pehle likh kar dein. Change sirf anniversary par, minimum premium aur mode availability ke hisaab se hota hai."
      ]);
      const c=i===1?12:10;
      add(i,"copy","Physical policy copy",c+".1–"+c+".2",[[i===1?30:26,c+".1. If You wish",(c+1)+". Policy Servicing"]],[
        "Apply for a physical copy. A duplicate costs ₹100 in printing charges plus stamp duty.",
        "छपी प्रति के लिए आवेदन दें। दूसरी प्रति के लिए ₹100 छपाई शुल्क और स्टाम्प शुल्क लगता है।",
        "Physical copy ke liye apply karein. Duplicate ke liye ₹100 printing fees aur stamp duty lagti hai."
      ]);
      add(i,"debt","Unpaid policy loan",i===1?"10.7–10.10":"9.6–9.7",i===1?
        [[29,"10.7. We will recover","11. Vesting"]]:[[26,"9.6. For In","10. Issuance"]],[
        "Outstanding principal and interest reduce benefits. For an in-force policy, a balance above surrender value alone does not terminate it. Other policy states have separate foreclosure conditions.",
        "बकाया कर्ज और ब्याज लाभ से कटते हैं। सक्रिय पॉलिसी में केवल बकाया समर्पण मूल्य से अधिक होने पर पॉलिसी समाप्त नहीं होती। अन्य स्थितियों की शर्तें अलग हैं।",
        "Outstanding loan aur interest benefits se katte hain. In-force policy mein sirf balance surrender value se upar hone par policy band nahi hoti. Baaki states ke foreclosure rules alag hain."
      ]);
    }
    const claimPages=[31,30,26,26];
    const claimParts=[
      [[31,"1.1 The Claimant,","1.3 Claim"]],
      [[30,"1.1. The Claimant,","1.2.9. Claim"]],
      [[26,"1.1 The Claimant should","1.3 Claim"]],
      [[26,"1.1. The Claimant,","III. CONDITIONS"],[27,"1.2.1. Policy Document","1.3. Claim"]]
    ];
    add(i,"claim","Death claim documents","Death claim §1.1–1.2",claimParts[i],papers);
    add(i,"claimTime","When to file a claim",i===1?"Death claim §1.2.9":"Death claim §1.3",i===1?
      [[30,"1.2.9. Claim","III. CONDITIONS"],[31,"impact the claim settlement","However,"]]:
      [[i===3?27:claimPages[i],i===3?"1.3. Claim under":"1.3 Claim under",i===3?"1.4. We will pay":"1.4 We will pay"]],timing);
  }
  add(0,"copy","Physical policy copy","14.1–14.2",[[30,"14.1. If You wish","15. Policy Servicing"]],[
    "Apply for a physical copy. For a duplicate, pay ₹100 printing charges plus stamp duty and GST.",
    "छपी प्रति के लिए आवेदन करें। दूसरी प्रति का शुल्क ₹100 के साथ स्टाम्प शुल्क और जीएसटी है।",
    "Physical copy ke liye apply karein. Duplicate par ₹100, stamp duty aur GST lagte hain."
  ]);
  add(0,"surrender","Surrender by payment type","11.1–11.2.4",[[29,"11.1. Paid","11.2.4.2."],[32,"2.1. You may Surrender","3. Termination"]],[
    "An in-force policy may be surrendered during the term, or a lapsed one before revival expires. The detailed rule pays nothing for Regular Pay. Single Pay uses 70% of the single premium times the unexpired term fraction. Limited Pay requires the first two full years’ premiums. The general surrender clause must be read with these payment-type limits.",
    "सक्रिय पॉलिसी अवधि में और लैप्स पॉलिसी बहाली अवधि समाप्त होने से पहले सरेंडर कर सकते हैं। नियमित भुगतान में कोई राशि नहीं है। एकल में प्रीमियम का 70% शेष अवधि के अनुपात से मिलता है। सीमित भुगतान में पहले दो पूरे वर्षों का प्रीमियम ज़रूरी है।",
    "Active policy term mein ya lapsed policy revival period end se pehle surrender ho sakti hai. Regular Pay mein kuch nahi milta. Single Pay mein premium ka 70% remaining term fraction se multiply hota hai. Limited Pay mein pehle 2 saal ka full premium chahiye."
  ]);
  add(2,"surrender","Surrender and cancellation value","6.3–6.4 · Cancellation §2",[[24,"6.3 Paid-up Benefit","7. Revival"],[27,"2. Policy Cancellation Value","3. Policy Canc"]],[
    "There is no surrender or paid-up value. A separate cancellation value may apply for Single Pay or Limited Pay with two consecutive full years paid. It uses 70% of the applicable premiums times the unexpired term fraction. Regular Pay has no cancellation value.",
    "सरेंडर या पेड-अप मूल्य नहीं है। एकल भुगतान या लगातार दो पूरे वर्ष चुकाए गए सीमित भुगतान में अलग रद्दीकरण मूल्य संभव है। यह लागू प्रीमियम के 70% और शेष अवधि के अनुपात से निकलता है। नियमित भुगतान में यह मूल्य नहीं है।",
    "Surrender ya paid-up value nahi hai. Single Pay ya 2 consecutive full years paid Limited Pay par alag cancellation value ho sakti hai. Applicable premium ka 70% remaining term fraction se multiply hota hai. Regular Pay mein cancellation value nahi hai."
  ]);
  add(0,"death","Death benefit","5.1–5.3",[[27,"5.1. On death","5.4. Death Benefit"]],[
    "For an admissible in-force claim, Regular or Limited Pay uses the highest of 11 times annualized premium, 105% of total premiums paid and the option-specific absolute death amount. Single Pay compares 1.25 times single premium with that absolute amount.",
    "स्वीकार्य सक्रिय दावे पर नियमित या सीमित भुगतान में वार्षिकीकृत प्रीमियम का 11 गुना, चुकाए गए कुल प्रीमियम का 105% और विकल्प की मृत्यु राशि में सबसे बड़ी राशि लें। एकल भुगतान में 1.25 गुना प्रीमियम और विकल्प की राशि की तुलना होती है।",
    "Admissible active claim mein Regular ya Limited Pay par 11 times annualized premium, paid premiums ka 105% aur option ki absolute death amount mein highest lagta hai. Single Pay par 1.25 times premium aur absolute amount compare hote hain."
  ]);
  add(0,"installments","Death benefit instalments","5.4.1–5.4.5",[[27,"5.4. Death Benefit",null],[28,"5.4.4. In case","5.4.6."]],[
    "For an admissible death claim the nominee can choose a lump sum, instalments over 5, 10, 15 or 20 years, or both. The choice is fixed. Below the minimum instalment the entire benefit is a lump sum.",
    "स्वीकार्य मृत्यु दावे में नॉमिनी एकमुश्त, 5, 10, 15 या 20 वर्ष की किस्तें या दोनों चुन सकता है। चयन बदल नहीं सकता। न्यूनतम किस्त से कम पर पूरा लाभ एकमुश्त मिलता है।",
    "Admissible death claim par nominee lump sum, 5, 10, 15 ya 20 saal ki instalments ya dono chun sakta hai. Choice fixed hai. Minimum instalment se kam ho toh poora lump sum milta hai."
  ]);
  add(1,"death","Death during income payments","1.1–1.1.4",[[24,"1.1. On the death",null],[25,"1.1.1. Life Income","1.1.5."]],[
    "With Life Income, death ends the in-force plan after a lump sum. With Guaranteed Income, death before payout also ends it after a lump sum. After payout starts, remaining guaranteed income continues in addition to the lump sum, with a discounted cash option.",
    "सक्रिय लाइफ़ इनकम में मृत्यु पर एकमुश्त भुगतान के बाद योजना समाप्त होती है। गारंटीड इनकम में भुगतान शुरू होने से पहले यही नियम है। बाद में एकमुश्त राशि के साथ शेष आय जारी रहती है या उसका छूटयुक्त मूल्य चुन सकते हैं।",
    "Active Life Income mein death par lump sum ke baad plan end hota hai. Guaranteed Income mein payout se pehle bhi aisa hai. Payout shuru hone ke baad lump sum ke saath baaki income chalti hai ya discounted cash option le sakte hain."
  ]);
  add(2,"death","Death benefit and waiting period","1.1–1.1.6 · Part B §49",[[23,"1.1. On death","1.1.3. On death"],[23,"1.1.3. On death","1.1.6. Absolute"],[21,"49. Waiting Period","The above definitions"]],[
    "During the initial 45 days, non-accidental death uses eligible premiums excluding taxes, not the death sum assured. For admissible accidental death or after waiting, Regular and Limited Pay use the highest of 10 times annualized premium, 105% of premiums paid and the absolute death amount. Single Pay uses the higher of 125% of single premium and the absolute amount.",
    "पहले 45 दिनों में गैर-दुर्घटना मृत्यु पर कर रहित पात्र प्रीमियम मिलता है। स्वीकार्य दुर्घटना या प्रतीक्षा के बाद नियमित और सीमित भुगतान में वार्षिकीकृत प्रीमियम का 10 गुना, भुगतान का 105% और मृत्यु राशि में अधिकतम मिलता है। एकल में 125% या मृत्यु राशि में बड़ी राशि लागू है।",
    "Pehle 45 din mein non-accidental death par eligible premiums bina tax milte hain. Admissible accident ya waiting ke baad Regular aur Limited mein 10 times annualized premium, paid premiums ka 105% aur absolute amount mein highest lagta hai. Single mein 125% ya absolute amount mein higher lagta hai."
  ]);
  add(3,"death","Death benefit","1.1–1.1.3",[[22,"1.1. If the Base Policy","2. Survival Benefit"]],[
    "If in force and the claim is admissible, the lump sum is the highest of 11 times annualized premium, basic sum assured and 105% of total premiums paid up to death.",
    "सक्रिय पॉलिसी पर स्वीकार्य दावे में वार्षिकीकृत प्रीमियम का 11 गुना, मूल बीमा राशि और मृत्यु तक कुल प्रीमियम के 105% में सबसे बड़ी राशि एकमुश्त मिलती है।",
    "Active policy par admissible claim mein 11 times annualized premium, basic sum assured aur death tak paid premiums ka 105% mein highest amount lump sum milta hai."
  ]);
  const option=[25,"3.1. Under this option","II. CONDITIONS"];
  const common=[[26,"3.6. There will","3.11. The increase"],[26,"3.11. The increase","3.12. Valid"],[26,"3.12. Valid",null],option];
  const baseParts={
    marriage:[[26,"3.5.1. On marriage","3.5.2."],...common],
    child:[[26,"3.5.2. On live birth","3.5.4."],[26,"3.5.5. In case","3.6. There will"],...common],
    house:[[26,"3.5.4. On purchase","3.5.5."],...common],
    future:[option,[26,"3.11. The increase","3.12. Valid"]],
    increasing:[[25,"2.1. Under this option","3. Level Cover"]],
    level:[[25,"1.1. Under this option","2. Increasing"]],
    frequency:[[24,"1.4. The Premium","1.5. If We"]],
    partial:[[24,"1.6. If We","1.7. If We"]],
    grace:[[28,"9.1. You can pay","10. Lapse"],[28,"10. Lapse","Half Yearly 25,000"]],
    revival:[[30,"12.1. You can revive","12.6."],[30,"12.8. You cannot","13. Policy Loan"]],
    loan:[[30,"13.1. Your Policy","14. Issuance"]],
    maturity:[[28,"6.1. There is no","8. Rider"]],
    rider:[[28,"8.1. You are eligible","POLICY TERMS"]],
    spouse:[[27,"4.1. This is an Optional","4.2.3."],[31,"17. Exclusions","1. Death Claim"]]
  };
  for(const [id,parts] of Object.entries(baseParts)) {
    catalogues[ids[0]][id]={parts,pages:[...new Set(parts.map(p=>p[0]))]};
  }
  return catalogues;
})();
if(typeof module!=="undefined") module.exports=SabootClauses;
