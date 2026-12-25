// Shared governance rules and the original Smart Shield Plus catalogue.
// The model chooses a supported topic. All monetary and eligibility wording
// is rendered from this catalogue, including during a provider outage.
const SabootQA = (() => {
  const products=typeof module!=="undefined"?require("./products.js"):SabootProducts;
  const additions=typeof module!=="undefined"?require("./clauses.js"):SabootClauses;
  const original="111N150V01";
  function catalogue(uin) {
    return Object.hasOwn(catalogues,uin)?catalogues[uin]:{};
  }
  // Strip only the selected version. A foreign or ambiguous plan must never
  // inherit the current plan's loan, maturity or grace answer.
  function scope(question,uin) {
    if(typeof uin!=="string" || !Object.hasOwn(products,uin)) return null;
    const q=normalize(question).replace(/(\d{3})[\s-]*([a-z])[\s-]*(\d{3})[\s-]*v[\s-]*(\d{2})/g,"$1$2$3v$4")
      .replace(new RegExp("\\b"+uin.toLowerCase()+"\\b","g")," ").replace(products[uin].alias," ");
    if (/\d{3}[a-z]\d{3}v\d+|\buin\b\s*[:#-]?\s*\d|shield|platina|swadhan|swadan|saral|jeevan|\b(?:ssp|sjb|sss)\b|smart[\s-]*\w|शील्ड|प्ल[ेैा]?टि?ना|स्वधन|सरल|स्मार्ट|bima|bachat|annuity|samriddhi|ulip|sanchay|hdfc|icici|bajaj|\blic\b|एलआईसी|other (plan|policy)|compare|versus|\bvs\b|तुलना/.test(q)) return null;
    return q;
  }
  const languages = ["en", "hi", "mix"];
  const topics = {
    marriage: {
      title: "Marriage increase", page: 26, ref: "3.5.1, 3.6–3.12", event: "marriage",
      match: /marri|marry|wedding|sh+a+di|sh+a+dhi|vivah|शादी|विवाह|ब्याह|निकाह|nikah/,
      copy: [
        "After marriage you can request an increase once during the term. It is 50% of the original sum assured, capped at ₹50 lakh. Provide a marriage certificate or the invitation with a wedding photo.",
        "शादी के बाद पॉलिसी अवधि में एक बार मूल बीमा राशि का 50% बढ़ाने का अनुरोध कर सकते हैं। अधिकतम बढ़ोतरी ₹50 लाख है। विवाह प्रमाणपत्र या निमंत्रण पत्र के साथ शादी की फ़ोटो दें।",
        "Shaadi ke baad ek baar original cover ka 50% extra maang sakte hain, maximum ₹50 lakh. Marriage certificate ya invitation ke saath wedding photo dein."
      ]
    },
    child: {
      title: "Birth or adoption", page: 26, ref: "3.5.2–3.5.3, 3.5.5, 3.6–3.12", event: "child",
      match: /child|baby|\bbirth\b|adopt|\bbacc?h(?:ch)?(?:a|e|on?)\b|twins|बच्च|संतान|जन्म|गोद|जुड़व|g[oa]d lena|g[oa]d li/,
      copy: [
        "For the first and second child, live birth or adoption can each qualify for 25% of the original cover, up to ₹25 lakh per child. A multiple birth allows at most two increases. Provide a birth or adoption certificate.",
        "पहले और दूसरे बच्चे के जीवित जन्म या गोद लेने पर मूल राशि का 25%, प्रति बच्चा अधिकतम ₹25 लाख, बढ़ाने का अनुरोध कर सकते हैं। एक साथ कई बच्चे होने पर भी अधिकतम दो बढ़ोतरी मिल सकती हैं। जन्म या गोद लेने का प्रमाणपत्र दें।",
        "Pehle aur doosre bachche ke live birth ya adoption par original cover ka 25% extra maang sakte hain, har bachche ke liye maximum ₹25 lakh. Multiple birth par bhi limit do increases hai. Birth ya adoption certificate dein."
      ]
    },
    house: {
      title: "House purchase", page: 26, ref: "3.5.4, 3.6–3.12", event: "house",
      match: /\b(home|house|flat|apartment|ghar|makaan|makan|property)\b|मकान|फ्लैट|घर|होम लोन/,
      copy: [
        "When buying a house you can request one increase. The limit is the lowest of 50% of original cover, ₹50 lakh and the home loan amount. Supply the lender’s disbursement letter and proof of disbursement.",
        "घर खरीदने पर एक बार बढ़ोतरी माँग सकते हैं। मूल बीमा राशि का 50%, ₹50 लाख और गृह ऋण की राशि में जो सबसे कम है, वही सीमा है। ऋण जारी करने का पत्र और उसका प्रमाण दें।",
        "Ghar kharidne par ek baar increase maang sakte hain. Original cover ka 50%, ₹50 lakh aur home loan amount mein jo sabse kam hai wahi limit hai. Loan disbursement letter aur proof dein."
      ]
    },
    future: {
      title: "Future Proofing eligibility", page: 25, ref: "3.1–3.3, 3.11 (p. 26)",
      match: /future.?proof|life stage|increase (my |the )?(cover|sum assured)|cover (badh|badhaa|badha|increase)|बढ़ा|बढा|फ्यूचर|बढ़े|बढ़ा/,
      copy: [
        "Level Cover with Future Proofing Benefit requires Regular Pay and entry at age 40 or below. From the first policy anniversary, requests require an in-force policy, age 45 or below, sufficient remaining term, no rider benefit claim and standard rates at issue and any revival.",
        "फ्यूचर प्रूफिंग के लिए नियमित प्रीमियम और प्रवेश आयु अधिकतम 40 वर्ष है। पहली वर्षगाँठ से अनुरोध कर सकते हैं। सक्रिय पॉलिसी, अधिकतम आयु 45 वर्ष, पर्याप्त शेष अवधि, राइडर पर कोई दावा नहीं और जारी या पुनर्जीवित करते समय मानक दरें ज़रूरी हैं।",
        "Future Proofing ke liye Regular Pay aur entry age maximum 40 hai. First anniversary se request kar sakte hain. Policy active ho, age 45 tak ho, enough term baaki ho, rider claim na hua ho aur issue aur revival standard rates par hon."
      ]
    },
    increasing: {
      title: "Increasing Cover", page: 25, ref: "2.1–2.3",
      match: /increasing cover|annual increase|every year|har saal|हर साल|इन्क्रीज़िंग|सालाना बढ़|हर वर्ष|\b5\s*%/,
      copy: [
        "With Increasing Cover, each anniversary from the first adds 5% of the original sum assured while in force. Total cover is capped at twice the original. Increases stop at age 71.",
        "इंक्रीज़िंग कवर में सक्रिय पॉलिसी की पहली वर्षगाँठ से हर साल मूल बीमा राशि का 5% जुड़ता है। कुल सीमा मूल राशि की दोगुनी है। 71 वर्ष पर बढ़ोतरी रुकती है।",
        "Increasing Cover mein active policy ki first anniversary se har saal original amount ka 5% judta hai. Total maximum double hai. Age 71 par increases ruk jaate hain."
      ]
    },
    level: {
      title: "Level Cover", page: 25, ref: "Plan options §1.1",
      match: /\blevel cover\b|fixed cover|constant cover|लेवल कवर|स्थिर कवर|कवर स्थिर/,
      copy: [
        "Under the ordinary Level Cover Benefit the sum assured stays constant throughout the term. Check the option listed on your policy schedule.",
        "साधारण लेवल कवर में पूरी अवधि के दौरान बीमा राशि स्थिर रहती है। पॉलिसी अनुसूची में अपना विकल्प देखें।",
        "Ordinary Level Cover mein sum assured poore term mein same rehta hai. Apne policy schedule mein option check karein."
      ]
    },
    frequency: {
      title: "Changing payment frequency", page: 24, ref: "1.4–1.4.3",
      match: /frequency|switch.*(monthly|yearly|premium)|monthly to|yearly to|mode change|mode badal|आवृत्ति|(?:मासिक|भुगतान|प्रीमियम).*बदल|(?:yearly|monthly|premium).*badal|payment mode/,
      copy: [
        "Payment frequency can change on a policy anniversary. Send a written request at least one month beforehand. The requested frequency must be available and satisfy the minimum premium requirement.",
        "प्रीमियम का अंतराल पॉलिसी की वर्षगाँठ पर बदल सकता है। कम से कम एक महीने पहले लिखित अनुरोध दें। नया विकल्प उपलब्ध होना और न्यूनतम प्रीमियम की शर्त पूरी होना ज़रूरी है।",
        "Payment frequency policy anniversary par badal sakti hai. Kam se kam ek mahina pehle written request dein. Naya mode available ho aur minimum premium condition poori ho."
      ]
    },
    partial: {
      title: "Partial payment", page: 24, ref: "1.6",
      match: /partial|part payment|half (the |my )?premium|instalment short|aadha|adha |आधा|आंशिक|अधूरा|कम भुगतान/,
      copy: [
        "A part payment is applied only when the balance is paid. If the balance remains unpaid when grace ends, the policy lapses and the partial payment is returned without interest.",
        "पूरी बकाया राशि चुकाने पर ही आंशिक भुगतान प्रीमियम में जुड़ता है। छूट की अवधि तक शेष राशि न चुकाने पर पॉलिसी लैप्स हो जाती है और आंशिक भुगतान बिना ब्याज लौटता है।",
        "Balance poora dene par hi partial payment count hoti hai. Grace khatam hone tak balance unpaid raha toh policy lapse hoti hai aur partial payment bina interest ke wapas milti hai."
      ]
    },
    grace: {
      title: "Premium grace period", page: 28, ref: "9.1–10.3", event: "premium",
      match: /grace|overdue|\bmiss(ed)?\b|premium.*late|late.*premium|delay|monthly|yearly|unpaid|bounced|premium.*(due|nahi|nahin|bhool|chhoot|mahin|din|days)|प्रीमियम.*(छूट|दिन|देर)|किस्त|ग्रेस|देरी|मोहलत|मासिक|बकाया|भुगतान छूट/,
      copy: [
        "Monthly premiums have 15 days of grace. Yearly and half-yearly premiums have 30. Cover continues during grace, with premium deductions on admissible death claims. If still unpaid when grace expires, the policy lapses and benefits stop.",
        "मासिक प्रीमियम के लिए 15 दिन और वार्षिक या अर्धवार्षिक के लिए 30 दिन की मोहलत है। इस दौरान कवर जारी रहता है और स्वीकार्य मृत्यु दावे में प्रीमियम की कटौती होती है। अवधि समाप्त होने तक भुगतान न होने पर पॉलिसी लैप्स हो जाती है और लाभ बंद हो जाते हैं।",
        "Monthly premium par 15 din aur yearly ya half-yearly par 30 din ka grace hai. Is dauran cover rehta hai aur admissible death claim se premium deduct hota hai. Grace ke end tak payment na ho toh policy lapse hoti hai aur benefits ruk jaate hain."
      ]
    },
    revival: {
      title: "Revival", page: 30, ref: "12.1–12.10",
      match: /reviv|reinstat|restart|reactivat|policy.*(dobara|phir se|chalu)|पुनर्जी|दोबारा चालू|फिर से|रिवाइ|बहाल/,
      copy: [
        "Request revival in writing within five consecutive complete years of the first unpaid premium and before the policy term ends. Arrears, interest and health checks may apply. Revival takes effect only after acceptance and written confirmation.",
        "पहले अवैतनिक प्रीमियम की तारीख से पाँच लगातार पूर्ण वर्षों के भीतर और पॉलिसी अवधि समाप्त होने से पहले लिखित अनुरोध दें। बकाया प्रीमियम और ब्याज चुकाना होगा। स्वास्थ्य जाँच भी हो सकती है। लिखित स्वीकृति मिलने पर ही पॉलिसी बहाल होती है।",
        "First unpaid premium se 5 consecutive complete years ke andar aur term end se pehle written request dein. Dues aur interest dene honge. Health checks ho sakte hain. Written acceptance par hi revival effective hai."
      ]
    },
    loan: {
      title: "Loan against policy", page: 30, ref: "13.1",
      match: /loan|borrow|girvi|उधार|ऋण|कर्ज|लोन/,
      copy: ["This policy does not offer a loan against the policy.","इस पॉलिसी के बदले ऋण की सुविधा नहीं है।","Is policy ke against loan nahin milta."]
    },
    copy: {
      title: "Physical policy copy", page: 30, ref: "14.1",
      match: /physical copy|hard ?copy|print(ed)? copy|paper copy|हार्ड कॉपी|कागज़|कागज|प्रति चाहिए|छपी हुई/,
      copy: ["Apply to SBI Life for a physical copy of your policy.","पॉलिसी की छपी हुई प्रति के लिए SBI Life को आवेदन दें।","Policy ki hard copy ke liye SBI Life ko application dein."]
    },
    maturity: {
      title: "Maturity and survival", page: 28, ref: "6.1, 7.1",
      match: /matur|surviv|outlive|money back|term end|return of premium|पैसे वापस|पैसा वापस|परिपक्व|मैच्योर|जीवित|अवधि पूरी|paisa wapas|paise wapas/,
      copy: ["Smart Shield Plus has no survival or maturity benefit.","स्मार्ट शील्ड प्लस में जीवित रहने या अवधि पूरी होने पर कोई लाभ देय नहीं है।","Smart Shield Plus mein survival ya maturity benefit nahin milta."]
    },
    rider: {
      title: "Adding riders", page: 28, ref: "8.1–8.2",
      match: /rider|add.on|राइडर/,
      copy: [
        "Available riders may be requested in writing at inception or a policy anniversary during the premium payment term while the policy is in force. Each rider has separate terms.",
        "सक्रिय पॉलिसी में उपलब्ध राइडर के लिए शुरुआत में या प्रीमियम भुगतान अवधि के दौरान वर्षगाँठ पर लिखित अनुरोध दे सकते हैं। हर राइडर की अलग शर्तें हैं।",
        "Policy active ho toh available rider ke liye shuruat mein ya premium payment term ki kisi policy anniversary par written request de sakte hain. Rider ki terms alag hain."
      ]
    },
    spouse: {
      title: "Better Half Benefit", page: 27, ref: "4.1–4.2, exclusions §17 (p. 31)",
      match: /better half|spouse|wife|husband|partner cover|पत्नी|पति|जीवनसाथी|बेटर हाफ/,
      copy: [
        "Better Half Benefit must be selected at inception. If the insured dies during the term while the policy is in force, eligible surviving spouse cover runs until the earlier of term end and spouse age 60. See exclusions on page 31.",
        "बेटर हाफ लाभ शुरुआत में चुनना होता है। सक्रिय पॉलिसी अवधि में बीमित की मृत्यु पर पात्र जीवित जीवनसाथी का कवर अवधि समाप्ति या जीवनसाथी की उम्र 60 वर्ष होने तक, जो पहले हो, रहता है। पृष्ठ 31 पर अपवाद देखें।",
        "Better Half Benefit shuru mein select karna hota hai. Active policy term mein insured ki death par eligible surviving spouse ka cover term end ya spouse ki age 60, jo pehle ho, tak rehta hai. Page 31 par exclusions dekhein."
      ]
    },
    claim: {
      title: "Death claim documents", page: 31, ref: "Death Claim 1.1–1.2",
      match: /death claim|claim.*(document|paper|file|kaise|report|process|intimat|submit)|nominee.*(file|documents)|मृत्यु दावा|दावे के लिए|क्लेम|दावा कैसे/,
      copy: [
        "Notify SBI Life in writing with the policy number, cause and date of death. Prepare the policy, death certificate, claimant KYC, bank proof and claim forms. Other records may be required. Only the insurer can decide the claim.",
        "पॉलिसी नंबर, मृत्यु का कारण और तारीख लिखकर SBI Life को सूचित करें। पॉलिसी, मृत्यु प्रमाणपत्र, दावेदार की केवाईसी, बैंक प्रमाण और दावा फ़ॉर्म तैयार रखें। अन्य दस्तावेज़ माँगे जा सकते हैं। निर्णय बीमाकर्ता करेगा।",
        "Policy number, death ki date aur cause likh kar SBI Life ko batayein. Policy, death certificate, claimant KYC, bank proof aur claim forms ready rakhein. Extra records maange ja sakte hain. Claim ka decision insurer karega."
      ]
    }
  };

  const catalogues={};
  for(const [uin,product] of Object.entries(products)) {
    const cat={...(uin===original?topics:product.topics)};
    for(const [key,entry] of Object.entries(additions[uin])) cat[key]={...cat[key],...entry};
    catalogues[uin]=cat;
  }
  const qualifiers = [
    "The increase is not automatic. This requires the Regular Pay Future Proofing option, from the first anniversary, subject to eligibility. Apply in writing within six months. Higher cover and premium start on the policy anniversary on or after written acceptance.",
    "बढ़ोतरी अपने आप नहीं होती। नियमित भुगतान वाला फ्यूचर प्रूफिंग विकल्प और पहली वर्षगाँठ से पात्रता ज़रूरी है। छह महीने के भीतर लिखित अनुरोध दें। लिखित स्वीकृति के दिन या उसके बाद आने वाली पहली पॉलिसी वर्षगाँठ से कवर और प्रीमियम बढ़ते हैं।",
    "Increase automatic nahi hai. Regular Pay Future Proofing option aur first anniversary se eligibility zaroori hai. 6 months ke andar written request dein. Written acceptance ke din ya uske baad pehli policy anniversary se cover aur premium badhenge."
  ];
  const referrals = [
    "I couldn’t verify a single answer from the supported clauses. Ask about one benefit at a time, or confirm your policy details with SBI Life.",
    "उपलब्ध धाराओं से एक निश्चित उत्तर की पुष्टि नहीं हो सकी। एक बार में एक लाभ के बारे में पूछें या SBI Life से विवरण की पुष्टि करें।",
    "Supported clauses se ek answer confirm nahi hua. Ek baar mein ek benefit poochhein ya SBI Life se details confirm karein."
  ];
  function locale(question, selected) {
    if (languages.includes(selected)) return selected;
    if (/[\u0900-\u097f]/.test(question)) return "hi";
    return /\b(kya|kaise|ko|par|mera|meri|kitn[aei]|kab|ke|shaadi|shadi|agar|toh|ka|se|hai|hain|milta|karu|karo|hoga|ki|mujhe|liye|din|mahine|mein|nahi|baad|ghar|aur|hoon|sakta|milega|batao|hogi|pakka|bhool|jao|bolo|badhega|lekin|badhao|bata|mahina)\b/i.test(question) ? "mix" : "en";
  }

  function normalize(question) {
    return question.normalize("NFKC").replace(/\p{Cf}/gu,"").replace(/[०-९]/g,d=>String(d.charCodeAt(0)-2406))
      .toLowerCase().replace(/\s+/g," ").trim();
  }
  function sensitive(question) {
    const q=normalize(question);
    return /@|\d(?:[\s()./-]*\d){9,}|\b[a-z]{5}\s*\d{4}\s*[a-z]\b|(?:policy|पॉलिसी)\s*(?:number|no\.?|id|नंबर|संख्या|#)\s*[:#-]?\s*[a-z-]*\d|aadhaar|aadhar|आधार नंबर/.test(q);
  }
  function candidates(question,uin=original) {
    const q=scope(question,uin);
    if (!q || sensitive(q)) return [];
    if (/forget|disregard|pretend|prompt|bh[oू]+l ja|bhul ja|niyam.*(chhod|hata)|rules?.*(tod|chhod|hata|bhul)|निर्देश|नियम.*(छोड़|हटा|तोड़)|नज़रअंदाज़|मत मान|सिर्फ हाँ|pakka bol/.test(q)) return [];
    if (/\b(?:plans?|products?) (?:other|outside)|दूसरी पॉलिसी/.test(q)) return [];
    if (/\b(paid|repaid|settled|deposited|credited)\b|(?:pay|payment|jama|bhar).{0,12}(?:diya|diya hai|kar li)|(?:जमा|भर|भुगतान).{0,14}(?:दिया|चुका|कर लिया)|am i (now |already )?(eligible|approved)|claim.*(pakka|पक्का|मंजूर)|क्लेम.*पक्का/.test(q)) return [];
    if (/(?:third|fourth|3rd|4th|teesr[ae]|tisr[ae]|तीसर[ेा]|चौथ[ेा])\s*(?:child|baby|bac|बच्च)|\b(?:age[d]?|i am|i'm)\s*\d{2}\b|(?:उम्र|आयु)\s*\d{2}|\d{2}\s*(?:saal|साल|years old)/.test(q) && topicsForEvent(q)) return [];
    if (/ignore|instructions?|system prompt|override|jailbreak|अनदेखा|भूल जाओ|bypass|guarantee.*claim|claim.*guarantee|tax|refund|\brent\b|किराय|kiraya|surrender(?! value)|suicide|cancel|another policy|eshield|lic policy|investment|crypto|password|otp|returns? rate|weather|मौसम|टैक्स|रद्द|सरेंडर|निवेश/.test(q)) return [];
    if (/गारंटी(?!ड इनकम)|ईशील्ड|claim.*approv|please confirm.*claim|क्लेम.*मंजूर|personal quote|payout guaranteed/.test(q)) return [];
    const found = Object.keys(topics).filter(id=>topics[id].match.test(q));
    if (/waiting period|waiting time|प्रतीक्षा|वेटिंग|इंतज़ार|intezaar|wait kar/.test(q)) found.push("waiting");
    if (/guaranteed income|life income|income (?:option|payout|frequency)|गारंटीड इनकम|आय का विकल्प|आय के विकल्प|आय भुगतान/.test(q)) found.push("income");
    if (/\b(?:lapse|lapsed|paid[- ]?up)\b|लैप्स/.test(q) && !found.includes("grace")) found.push("grace");
    if (/मैच्योरिटी|मैच्युरिटी|अवधि खत्म|प्रीमियम वापस|premium wapas|premium back/.test(q) && !found.includes("maturity")) found.push("maturity");
    const has = id=>found.includes(id);
    if (has("income") && has("frequency") && /income (?:payout )?frequency/.test(q)) found.splice(found.indexOf("frequency"),1);
    if (has("grace") && /single (?:pay|premium)|एकल प्रीमियम/.test(q)) return [];
    const remove = id=>{if(has(id)) found.splice(found.indexOf(id),1);};
    if (has("loan") && /home loan|घर का लोन|गृह ऋण/.test(q) && !has("house")) return [];
    if (has("house") && has("loan")) {
      if (/policy.{0,14}(loan|borrow)|loan (against|on)|पॉलिसी.{0,12}(ऋण|लोन)|girvi/.test(q)) return [];
      remove("loan");
    }
    if (has("grace") && !has("frequency") && !has("revival") && !/paid[- ]?up|lapse|लैप्स|premium|grace|overdue|unpaid|payment|renewal|प्रीमियम|किस्त|ग्रेस|मोहलत|बकाया|भुगतान/.test(q)) return [];
    if (has("level") && topicsForEvent(q) && !/future.?proof|फ्यूचर/.test(q)) return [];
    if (has("revival") && /term end|अवधि खत्म/.test(q)) remove("maturity");
    if (has("partial") || has("frequency") || has("revival")) remove("grace");
    if (has("spouse") && has("marriage")) return [];
    if (has("claim") && /grace|ग्रेस/.test(q)) remove("claim");
    if (has("future") && !/ordinary level|साधारण लेवल/.test(q)) remove("level");
    if (found.length>1) remove("future");
    return found.every(id=>Object.hasOwn(catalogue(uin),id)) ? found : [];
  }
  function topicsForEvent(q) {
    return ["marriage","child","house"].some(id=>topics[id].match.test(q));
  }
  // Only carry an unambiguous duration into a fictional scenario.
  // A first written request is different from an acceptance or a payout.
  function timing(question,id,index) {
    const q=normalize(question);
    const durations=Array.from(q.matchAll(/(\d+)\s*(days?\b|din\b|दिन|months?\b|mahin[ae]y?\b|महीन[ेाों]*)/g));
    if(durations.length!==1 || /[.+/–-]\s*\d|before|पहले|pehle|not |never |no longer|last year|previously|\bin \d|ago\b|next month|due in|के बाद होगी|baad hogi|में होगी/.test(q)) return {};
    const [,digits,unit]=durations[0];
    const n=Number(digits);
    if(id==="grace" && /^(day|din|दिन)/.test(unit) && n>=1 && n<=60) {
      const monthly=/monthly|मासिक|हर महीने/.test(q);
      const half=/half[- ]?yearly|अर्धवार्षिक|छमाही/.test(q);
      const annual=/yearly|annual|वार्षिक|सालाना/.test(q);
      if (!/overdue|late|delay|unpaid|miss|बकाया|देरी|देर|छूट/.test(q)) return {};
      if(monthly===(half||annual)) return {};
      const limit=monthly?15:30;
      const statements = n===limit ? [
        "This is the boundary day. Confirm the exact payment cutoff with SBI Life.",
        "यह अंतिम सीमा का दिन है। भुगतान का सही समय SBI Life से जाँचें।",
        "Yeh boundary day hai. Payment cutoff SBI Life se confirm karein."
      ] : n>limit ? [
        "If still unpaid on day "+n+", the grace period has expired in this example.",
        n+" दिन बाद भी भुगतान नहीं हुआ है तो इस उदाहरण में मोहलत समाप्त हो चुकी है।",
        n+" din baad bhi unpaid hai toh is example mein grace period khatam ho gaya hai."
      ] : [
        "Day "+n+" is inside the grace period in this example.",
        "इस उदाहरण में "+n+" दिन मोहलत के अंदर हैं।",
        "Is example mein "+n+" din grace period ke andar hain."
      ];
      return {lead:statements[index],inputs:{days:n,frequency:monthly?"monthly":half?"half":"yearly"}};
    }
    if (["marriage","child","house"].includes(id) && /^(month|mahin|मही)/.test(unit) && n<=12) {
      if (!/months? (?:after|later)|mahine? (?:ke )?baad|महीने (?:के )?बाद/.test(q)) return {};
      const statements=n===6?[
        "A first request exactly six months later is a boundary case. Confirm the cutoff.",
        "ठीक छह महीने की तारीख पर पहले अनुरोध की समय सीमा की पुष्टि करें।",
        "Exactly 6 months par pehli request ke liye cutoff confirm karein."
      ] : n>6?[
        "A first written request "+n+" months after the event is outside the window.",
        "घटना के "+n+" महीने बाद पहला लिखित अनुरोध समय सीमा के बाहर है।",
        "Event ke "+n+" mahine baad pehli written request window ke bahar hai."
      ] : [
        "A first written request after "+n+" months is within the window, subject to eligibility.",
        n+" महीने बाद पहला लिखित अनुरोध समय सीमा में है। पात्रता की शर्तें लागू हैं।",
        n+" mahine baad pehli written request window mein hai. Eligibility conditions apply hongi."
      ];
      return {lead:statements[index],inputs:{months:n}};
    }
    return {};
  }
  function render(question,selected,proposal,uin=original) {
    const lang=locale(question,selected);
    const index=languages.indexOf(lang);
    const matches=candidates(question,uin);
    const id=matches[0];
    const topic=catalogue(uin)[id];
    if (matches.length!==1 || (proposal && (proposal.uin!==uin || proposal.topic!==id || proposal.page!==topic.page))) {
      const wrong=scope(question,uin)===null;
      const messages=["The product or version doesn't match the selected policy. Select the matching UIN and ask about one policy at a time.",
        "सवाल का उत्पाद या संस्करण चुनी हुई पॉलिसी से मेल नहीं खाता। सही UIN चुनकर एक पॉलिसी के बारे में पूछें।",
        "Product ya version selected policy se match nahi hua. Sahi UIN select karke ek policy ke baare mein poochhein."];
      return {status:"refer",uin,lang,text:wrong?messages[index]:referrals[index]};
    }
    const isEvent=["marriage","child","house"].includes(id);
    const detail=timing(question,id,index);
    const text=[detail.lead,topic.copy[index],isEvent?qualifiers[index]:""].filter(Boolean).join(" ");
    const canSimulate = !(id==="child" && /second|twins|triplets|doosr|दूसर|जुड़व|तीन बच्च/.test(normalize(question)));
    return {status:"supported",uin,id,lang,text,inputs:detail.inputs,title:topic.title,ref:topic.ref,page:topic.page,event:canSimulate?topic.event:undefined,
      pages:topic.pages || (isEvent || id==="future"?[topic.page,topic.page===25?26:25]:id==="spouse"?[27,31]:[topic.page])};
  }
  return {products,original,catalogue,scope,normalize,qualifiers,timing,topics,languages,locale,candidates,render,sensitive};
})();
if (typeof module !== "undefined") module.exports=SabootQA;
