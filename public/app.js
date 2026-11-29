(function () {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const ui = {
    statusBox: $("#statusBox"),
    statusTitle: $("#statusTitle"),
    statusText: $("#statusText"),
    statusIcon: $("#statusIcon"),
    micButton: $("#micButton"),
    micCaption: $("#micCaption"),
    language: $("#languageSelect"),
    form: $("#questionForm"),
    input: $("#questionInput"),
    transcriptWrap: $("#transcriptWrap"),
    transcript: $("#transcriptInput"),
    transcriptContinue: $("#transcriptContinue"),
    clarifyPanel: $("#clarifyPanel"),
    clarifyTitle: $("#clarifyTitle"),
    clarifyPrompt: $("#clarifyPrompt"),
    confirmInput: $("#confirmInput"),
    confirmButton: $("#confirmButton"),
    editButton: $("#editButton"),
    languageFallbackButton: $("#languageFallbackButton"),
    result: $("#resultSection"),
    meaning: $("#meaningContent"),
    matchHeading: $("#matchHeading"),
    match: $("#matchContent"),
    next: $("#nextContent"),
    repeat: $("#repeatButton"),
    followup: $("#followupButton"),
    newCheck: $("#newCheckButton"),
    fallback: $("#fallbackPanel"),
    fallbackHeading: $("#fallbackHeading"),
    fallbackText: $("#fallbackText"),
    fallbackRetry: $("#fallbackRetryButton")
  };

  let referenceData = null;
  let additionalTranslations = null;
  let recognition = null;
  let state = "idle";
  let recognitionActive = false;
  let holdActive = false;
  let pointerWasListening = false;
  let pointerDownAt = 0;
  let suppressClick = false;
  let questionCount = 0;
  let transcriptConfidence = null;
  let lastQuestionText = "";
  let pending = null;
  let lastSpoken = "";
  let lastIntent = "";

  const languageConfig = {
    "hi-IN": { name: "Hindi", speech: "hi-IN" },
    "te-IN": { name: "Telugu", speech: "te-IN" },
    "ta-IN": { name: "Tamil", speech: "ta-IN" },
    "kn-IN": { name: "Kannada", speech: "kn-IN" },
    "mr-IN": { name: "Marathi", speech: "mr-IN" },
    "bn-IN": { name: "Bengali", speech: "bn-IN" },
    "en-IN": { name: "English", speech: "en-IN" },
    other: { name: "English fallback", speech: "en-IN" }
  };

  const teluguUi = {
    documentTitle: "సహాయత హెల్త్ — ఆరోగ్య విషయాలు సులభంగా",
    skipLink: "ప్రధాన విషయానికి వెళ్లండి",
    languageLabel: "భాష / Language",
    introEyebrow: "మీ కుటుంబానికి ఒక సహాయక ప్రారంభం",
    introTitle: "ఆరోగ్య సందేహాలకు సులభమైన సమాధానాలు.",
    introCopy: "క్యాష్‌లెస్ క్లెయిమ్, శస్త్రచికిత్స అంచనా లేదా మందు గురించి అడగండి. తెలుగులో మాట్లాడండి; TPA, non-payable, స్టెంట్ వంటి వైద్య పదాలను యథాతథంగా ఉపయోగించవచ్చు.",
    privateHelper: "మీ వ్యక్తిగత సహాయకుడు",
    helperQuestion: "నేను మీకు ఎలా సహాయం చేయగలను?",
    privacy: "ఈ యాప్‌లో భద్రపరచబడదు",
    readyTitle: "మీరు సిద్ధమైనప్పుడు ప్రారంభించండి",
    readyText: "మైక్‌ను నొక్కి మాట్లాడండి లేదా కింద మీ ప్రశ్న టైప్ చేయండి.",
    micStart: "మాట్లాడటం ప్రారంభించండి",
    micStop: "మాట్లాడటం ఆపండి",
    micCaption: "మాట్లాడటానికి నొక్కండి",
    micHelp: "మాట్లాడేటప్పుడు నొక్కి పట్టుకోండి లేదా ప్రారంభించడానికి / ఆపడానికి నొక్కండి.",
    voiceUnavailable: "ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు లేదు. టైప్ చేయండి లేదా నమూనా ఎంచుకోండి.",
    voiceUnavailableCaption: "వాయిస్ లేదు — కింద టైప్ చేయండి",
    voiceUnavailableAria: "వాయిస్ ఇన్‌పుట్ అందుబాటులో లేదు",
    microphoneDeniedTitle: "మైక్రోఫోన్ అనుమతి నిలిపివేయబడింది",
    microphoneDeniedText: "బ్రౌజర్‌లో మైక్రోఫోన్ అనుమతించండి లేదా ప్రశ్న టైప్ చేయండి.",
    voiceError: "వాయిస్ ఇన్‌పుట్‌లో సమస్య వచ్చింది. టైప్ చేయండి లేదా మళ్లీ ప్రయత్నించండి.",
    microphoneStartError: "మైక్రోఫోన్ ప్రారంభం కాలేదు. అనుమతిని తనిఖీ చేయండి లేదా ప్రశ్న టైప్ చేయండి.",
    textLabel: "లేదా మీకు కావలసిన సహాయాన్ని టైప్ చేయండి",
    inputPlaceholder: "ఉదాహరణ: నా క్యాష్‌లెస్ క్లెయిమ్ ఎందుకు పరిశీలనలో ఉంది?",
    sendQuestion: "ప్రశ్న పంపండి",
    ask: "అడగండి",
    trySample: "నమూనా ప్రయత్నించండి",
    sampleTpa: "క్యాష్‌లెస్ క్లెయిమ్ ప్రశ్న",
    samplePmjay: "PM-JAY శస్త్రచికిత్స అంచనా",
    sampleMedicine: "జెనరిక్ మందు సరిపోలిక",
    transcriptLabel: "నేను విన్నది — అవసరమైతే సవరించండి",
    transcriptPlaceholder: "విన్న మాటలను ఇక్కడ సవరించండి",
    transcriptContinue: "ఈ ప్రశ్నతో కొనసాగండి",
    checkThat: "ఒక్కసారి నిర్ధారించుకుందాం",
    editRecognized: "విన్న మాటలు లేదా సంఖ్యను సవరించండి",
    yesContinue: "అవును, కొనసాగించండి",
    editContinue: "సవరించి కొనసాగించండి",
    changeLanguage: "భాష మార్చండి",
    languageFallbackStatus: "పై నుంచి భాషను ఎంచుకుని, మళ్లీ మాట్లాడండి లేదా ప్రశ్న టైప్ చేయండి.",
    helperRailTitle: "మేము సహాయపడే మూడు విషయాలు",
    cashlessTitle: "క్యాష్‌లెస్ క్లెయిమ్",
    cashlessDescription: "TPA ప్రశ్న లేదా తిరస్కరణ అర్థం చేసుకుని, ఏమి అడగాలో తెలుసుకోండి.",
    surgeryTitle: "శస్త్రచికిత్స అంచనా",
    surgeryDescription: "PM-JAY నమూనా ప్యాకేజీతో అంచనాను పోల్చి వివరాలు తనిఖీ చేయండి.",
    medicineTitle: "జెనరిక్ మందు",
    medicineDescription: "జన్ ఔషధి మందు యొక్క ఉప్పు, మోతాదు, సరిపోలిక తెలుసుకోండి.",
    notSure: "ఎక్కడ ప్రారంభించాలో తెలియదా?",
    startHelp: "ఏం జరిగిందో చెప్పండి. అవసరమైతే ఒక చిన్న ప్రశ్న అడుగుతాను.",
    optionalApi: "ఐచ్ఛిక API సమాచారం:",
    keyNotSet: "కీ సెట్ చేయలేదు · నమూనా సమాచారం",
    languageSelector: "వాయిస్ భాష ఎంచుకోండి",
    voiceAssistant: "వాయిస్ సహాయకుడు",
    availableHelpers: "అందుబాటులో ఉన్న సహాయకాలు",
    resultEyebrow: "ఇక్కడి నుంచి ప్రారంభించండి",
    resultHeading: "మీకు ఉపయోగపడే సారాంశం",
    sampleInfo: "నమూనా సమాచారం",
    whatMeans: "దీని అర్థం",
    whatAskNext: "తర్వాత ఏమి అడగాలి",
    repeat: "మళ్లీ వినండి",
    followup: "మరొక ప్రశ్న అడగండి",
    followupMedicinePlaceholder: "ఉప్పు, మోతాదు లేదా ఏది నిర్ధారించాలి అని అడగండి…",
    followupPlaceholder: "ఈ సమాధానం గురించి మరొక ప్రశ్న అడగండి…",
    followupStatus: "ఒక అనుబంధ ప్రశ్న అడగండి. చిన్న ప్రశ్నకైతే ఇదే సహాయకాన్ని ఉపయోగిస్తాను.",
    retryStatus: "మళ్లీ మాట్లాడండి, టైప్ చేయండి లేదా నమూనాను ఎంచుకోండి.",
    newCheck: "కొత్తగా ప్రారంభించండి",
    tryAgain: "మళ్లీ ప్రయత్నించండి",
    disclaimerTitle: "సమాచారం కోసం మాత్రమే — వైద్య, చట్టపరమైన, బీమా లేదా ఆర్థిక సలహా కాదు.",
    disclaimerBody: "నమూనా మొత్తాలు, సరిపోలికలు అధికారికమైనవి కావు. మీ బీమా సంస్థ, ఆసుపత్రి, జన్ ఔషధి కేంద్రం లేదా నిపుణుడితో వివరాలు నిర్ధారించండి.",
    footerPrivacy: "పేజీ మూసినప్పుడు లేదా రీలోడ్ చేసినప్పుడు సమాచారం భద్రపరచబడదు.",
    tapToFinish: "వింటున్నాను… ఆపడానికి నొక్కండి",
    listeningTitle: "మీ మాట వింటున్నాను",
    listeningText: "మీ ప్రశ్న చెప్పండి. పూర్తయ్యాక మైక్‌ను నొక్కండి.",
    resultStatusTitle: "ఇది ఒక ఉపయోగకరమైన ప్రారంభం",
    resultStatusText: "ఇది నమూనా సమాచారం. అధికారిక వనరుతో వివరాలు నిర్ధారించండి.",
    clarifyingTitle: "ఒక చిన్న ప్రశ్న",
    confirmingTitle: "దయచేసి దీన్ని తనిఖీ చేయండి",
    fallbackTitle: "మరో విధంగా ప్రయత్నిద్దాం",
    fallbackStatus: "మీరు టైప్ చేయవచ్చు లేదా నమూనాను ఎంచుకోవచ్చు.",
    notUnderstood: "నేను సరిగ్గా అర్థం చేసుకోలేకపోయాను.",
    fallbackHelp: "క్యాష్‌లెస్ క్లెయిమ్, PM-JAY శస్త్రచికిత్స అంచనా లేదా మందు జెనరిక్ పేరు గురించి అడగండి. కింద ఉన్న నమూనా బటన్‌లను కూడా ప్రయత్నించండి.",
    resultMeaningTpa: "మీ బిల్లోని కొన్ని అంశాలు పాలసీ పరిధిలోకి రాకపోవచ్చు. query అంటే వివరాలు అడిగినట్టు; అది ఎప్పుడూ తుది తిరస్కరణ కాదు. వర్తించే నిర్ణయం మీ పాలసీ నిబంధనలు, బీమా సంస్థ సమాధానంపై ఆధారపడి ఉంటుంది.",
    resultTpaAsk1: "ఏ బిల్లు అంశాలను non-payableగా గుర్తించారు? ఒక్కో అంశం మొత్తం ఎంత?",
    resultTpaAsk2: "ప్రతి అంశానికి సంబంధించిన పాలసీ నిబంధన లేదా రాతపూర్వక కారణం ఇవ్వగలరా?",
    resultTpaAsk3: "ఆసుపత్రి వివరాలతో కూడిన బిల్లు లేదా వివరణను మళ్లీ పంపగలదా?",
    resultTpaLabel: "Non-payable అంశాలు",
    resultTpaNote: "నమూనా వివరణ మాత్రమే — పాలసీ లేదా క్లెయిమ్ రికార్డులు చూడలేదు.",
    resultTpaGeneralLabel: "క్యాష్‌లెస్ అభ్యర్థనకు రాతపూర్వక కారణం అడగండి",
    resultTpaGeneralMeaning: "మీ క్లెయిమ్ అభ్యర్థన పెండింగ్‌లో ఉండవచ్చు, అదనపు వివరాలు అడిగి ఉండవచ్చు లేదా తిరస్కరించి ఉండవచ్చు. మీ క్లెయిమ్‌ను ఈ నమూనా చూడలేదు. ఖచ్చితమైన రాతపూర్వక కారణం, క్లెయిమ్ నంబర్ అడగండి.",
    resultTpaGeneralAsk1: "ఇది ప్రశ్ననా, పెండింగ్‌లో ఉందా లేదా తుది నిర్ణయమా? రాతపూర్వకంగా ఇవ్వగలరా?",
    resultTpaGeneralAsk2: "క్లెయిమ్ నంబర్, పాలసీ నిబంధన ఏమిటి?",
    resultTpaGeneralAsk3: "ఆసుపత్రి వివరణ పంపగలదా లేదా తదుపరి చర్యలు చెప్పగలదా?",
    claimWordingHeading: "క్లెయిమ్ సందేశం",
    resultMeaningPmjay: "PM-JAY ప్యాకేజీ మొత్తాలు, అర్హత రాష్ట్రం, ఆసుపత్రి, ప్రస్తుత నియమాలపై మారవచ్చు. మీ అర్హతను లేదా ఆసుపత్రి బిల్లును ఈ నమూనా నిర్ధారించదు.",
    resultPmjayName: "మోకాలి మార్పిడి (నమూనా పోలిక)",
    resultCataractName: "కంటిశుక్లం శస్త్రచికిత్స (నమూనా పోలిక)",
    resultGallbladderName: "పిత్తాశయ శస్త్రచికిత్స (నమూనా పోలిక)",
    resultHerniaName: "హెర్నియా శస్త్రచికిత్స (నమూనా పోలిక)",
    resultPmjayRate: "రేటు / నమూనా పోలిక",
    resultPmjayReference: "నమూనా సూచన మొత్తం:",
    resultPmjayQuote: "మీరు చెప్పిన అంచనా:",
    resultPmjayHigher: "ఈ ఉదాహరణ సూచన కంటే ఎక్కువ",
    resultPmjayLower: "ఈ ఉదాహరణ సూచన కంటే తక్కువ",
    resultPmjaySame: "ఈ ఉదాహరణ సూచనతో సమానం",
    resultPmjayNotOfficial: "ఇది అధికారిక లేదా హామీ ఇచ్చిన ప్యాకేజీ ధర కాదు.",
    resultPmjayCaveat: "ఈ పోలికతో బీమా కవరేజ్ లేదా మీరు చెల్లించాల్సిన మొత్తం నిర్ధారణ కాదు.",
    resultPmjayAsk1: "ఆసుపత్రి నుంచి ఖచ్చితమైన PM-JAY ప్యాకేజీ పేరు / కోడ్, దానికి ప్రస్తుతం అనుమతి ఉందో అడగండి.",
    resultPmjayAsk2: "మందులు, ఇంప్లాంట్, గది, పరీక్షలు, తదుపరి సందర్శనలు ప్యాకేజీలో ఉన్నాయా అడగండి.",
    resultPmjayAsk3: "వేరుగా వసూలు చేసే అంశాలకు వివరాల బిల్లు తీసుకుని అధికారిక పథకం ద్వారా నిర్ధారించండి.",
    resultMeaningMedicine: "ఇది నమూనా బ్రాండ్-జెనరిక్ సమాచారం మాత్రమే; మందు మార్చమనే సూచన కాదు. ఉత్పత్తి, ఉప్పు, మోతాదు, రూపం, రోగికి సంబంధించిన సూచనలను ఫార్మసిస్ట్ లేదా వైద్యుడు నిర్ధారించాలి.",
    resultBrand: "నమూనా బ్రాండ్:",
    resultSalt: "ఉప్పు / పదార్థం:",
    resultStrength: "మోతాదు, రూపం:",
    resultGeneric: "జెనరిక్ సరిపోలిక:",
    resultJanAushadhi: "జన్ ఔషధి కేంద్రంలో ఇదే ఉప్పు, మోతాదు, రూపం ఉందో అడగండి; నిల్వ మారవచ్చు.",
    resultMedicineAsk1: "ప్రిస్క్రిప్షన్ లేదా ప్యాక్‌పై ఉన్న ఉప్పు, మోతాదు, మందు రూపాన్ని నిర్ధారించగలరా?",
    resultMedicineAsk2: "ఈ జెనరిక్ ఈ రోగికి, వాడుతున్న ఇతర మందులతో సరిపోతుందా?",
    resultMedicineAsk3: "జన్ ఔషధి కేంద్రంలో ఇదే మోతాదు, రూపం అందుబాటులో ఉందా?",
    resultMedicineForm: "మాత్ర",
    medicineMatchHeading: "ధర / జెనరిక్ సరిపోలిక",
    clarifyTpaTitle: "సందేశంలో ఏమని ఉంది?",
    clarifyTpaPrompt: "TPA సందేశంలోని ఒక చిన్న పదబంధం చెప్పగలరా? ఉదాహరణకు “non-payable”, “documents” లేదా “waiting period”.",
    clarifySurgeryTitle: "ఏ శస్త్రచికిత్సకు ఈ అంచనా?",
    clarifySurgeryPrompt: "శస్త్రచికిత్స పేరు చెప్పండి. ఉదాహరణకు మోకాలి మార్పిడి, కంటిశుక్లం, పిత్తాశయం లేదా హెర్నియా.",
    clarifyAmountTitle: "ఈ మొత్తాన్ని నిర్ధారించండి",
    unclearVoiceTitle: "నేను సరిగ్గా విన్నానా?",
    unclearVoicePrompt: "వాయిస్ స్పష్టంగా లేకపోవచ్చు. కొనసాగించే ముందు విన్న మాటలను నిర్ధారించండి లేదా సవరించండి.",
    sampleReferenceNote: "నమూనా పోలిక మాత్రమే; PM-JAY ప్యాకేజీ కోడ్, ధరలు, అర్హత, కలిపిన అంశాలు రాష్ట్రం మరియు ప్రస్తుత అధికారిక నిబంధనలతో మారవచ్చు.",
    sampleGenericOnly: "నమూనా సరిపోలిక మాత్రమే — మందు మార్చే ముందు ఫార్మసిస్ట్‌తో నిర్ధారించండి.",
    amountConfirmPrefix: "మీరు ",
    amountConfirmSuffix: " అని చెప్పారు. ఇది రూపాయల్లో మొత్తం అంచనా కదా?",
    heardPrefix: "నేను ఇలా విన్నాను: ",
    heardSuffix: ". సరిగా ఉందా?",
    resultTpaGeneralLabel: "క్యాష్‌లెస్ అభ్యర్థనకు రాతపూర్వక కారణం అడగండి",
    resultTpaGeneralMeaning: "మీ క్లెయిమ్ అభ్యర్థన పెండింగ్‌లో ఉండవచ్చు, అదనపు వివరాలు అడిగి ఉండవచ్చు లేదా తిరస్కరించి ఉండవచ్చు. మీ క్లెయిమ్‌ను ఈ నమూనా చూడలేదు. ఖచ్చితమైన రాతపూర్వక కారణం, క్లెయిమ్ నంబర్ అడగండి.",
    resultTpaGeneralAsk1: "ఇది ప్రశ్ననా, పెండింగ్‌లో ఉందా లేదా తుది నిర్ణయమా? రాతపూర్వకంగా ఇవ్వగలరా?",
    resultTpaGeneralAsk2: "క్లెయిమ్ నంబర్, పాలసీ నిబంధన ఏమిటి?",
    resultTpaGeneralAsk3: "ఆసుపత్రి వివరణ పంపగలదా లేదా తదుపరి చర్యలు చెప్పగలదా?",
    clarifyAmountQuestion: "ఏ మొత్తంతో పోల్చాలి?",
    clarifyAmountUnclear: "అంచనా మొత్తాన్ని నిర్ధారించగలరా?",
    clarifyMedicineTitle: "ఏ మందు పేరును తనిఖీ చేయాలి?",
    clarifyMedicineStrengthTitle: "మందు మోతాదును నిర్ధారించండి",
    clarifyAmountMultiple: "ఒకటి కంటే ఎక్కువ సంఖ్యలు వినిపించాయి. పోల్చడానికి మొత్తం అంచనాను రూపాయల్లో టైప్ చేయండి. నమూనా ప్యాకేజీ మాత్రమే చూడాలంటే ఖాళీగా వదలండి.",
    clarifyAmountUnclearPrompt: "ఆ మొత్తాన్ని స్పష్టంగా గుర్తించలేకపోయాను. మొత్తం అంచనాను రూపాయల్లో టైప్ చేయండి. ఉదాహరణకు 180000.",
    clarifyMedicinePrompt: "మందు బ్రాండ్ లేదా ఉప్పు పేరును ఖచ్చితంగా టైప్ చేయండి. తెలిసినట్లయితే మోతాదును కూడా చేర్చండి. మందు పేరును నేను ఊహించను.",
    clarifyMedicineStrengthPrompt: "ఈ మోతాదు నమూనా వివరాలతో సరిపోలలేదు. మందు ప్యాక్‌పై చూసి ఖచ్చితమైన మోతాదును టైప్ చేయండి.",
    amountAbove: "ఈ ఉదాహరణ సూచన కంటే ఎక్కువ",
    amountBelow: "ఈ ఉదాహరణ సూచన కంటే తక్కువ",
    amountSame: "ఈ ఉదాహరణ సూచనతో సమానం"
  };

  function isTelugu() {
    return ui.language.value === "te-IN";
  }

  function currentLocale() {
    if (isTelugu()) return teluguUi;
    return additionalTranslations && additionalTranslations[ui.language.value]
      ? additionalTranslations[ui.language.value]
      : null;
  }

  function hasLocalizedUi() {
    return currentLocale() !== null;
  }

  function translate(key, fallback) {
    const locale = currentLocale();
    return locale ? (locale[key] || fallback) : fallback;
  }

  function localizeInterface() {
    const locale = currentLocale();
    const localeCode = {
      "hi-IN": "hi",
      "te-IN": "te",
      "ta-IN": "ta",
      "kn-IN": "kn",
      "mr-IN": "mr",
      "bn-IN": "bn"
    }[ui.language.value] || "en";
    document.documentElement.lang = localeCode;
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const english = element.dataset.i18n;
      if (!element.dataset.englishText) element.dataset.englishText = element.textContent;
      if (locale && locale[english]) element.textContent = locale[english];
      else if (!locale && element.dataset.englishText) element.textContent = element.dataset.englishText;
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
      const key = element.dataset.i18nAria;
      const english = element.getAttribute("aria-label") || "";
      if (!element.dataset.englishAria) element.dataset.englishAria = english;
      element.setAttribute("aria-label", locale ? (locale[key] || english) : element.dataset.englishAria);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      const key = element.dataset.i18nPlaceholder;
      if (!element.dataset.englishPlaceholder) element.dataset.englishPlaceholder = element.placeholder;
      element.placeholder = locale ? (locale[key] || element.dataset.englishPlaceholder) : element.dataset.englishPlaceholder;
    });
    if (ui.transcript) {
      ui.transcript.setAttribute("aria-label", locale ? (locale.transcriptAria || locale.transcriptLabel) : "Recognized speech; edit before continuing");
      if (!ui.transcript.dataset.englishPlaceholder) ui.transcript.dataset.englishPlaceholder = "Edit the recognized words here";
      ui.transcript.placeholder = locale ? (locale.transcriptPlaceholder || ui.transcript.dataset.englishPlaceholder) : ui.transcript.dataset.englishPlaceholder;
    }
    if (state === "idle") {
      setState("idle", "Ready when you are", "Tap the mic, or type your question below.", "✦");
    }
  }

  function translateRuntime(text) {
    const locale = currentLocale();
    if (!locale) return text;
    const messageKeys = {
      "Ready when you are": "readyTitle",
      "Tap the mic, or type your question below.": "readyText",
      "I'm listening": "listeningTitle",
      "Say your question, then tap to finish.": "listeningText",
      "Listening… tap to finish": "tapToFinish",
      "Tap to speak": "micCaption",
      "Here is a helpful starting point": "resultStatusTitle",
      "This is sample information. Check details with the official source.": "resultStatusText",
      "One quick question": "clarifyingTitle",
      "Please check this": "confirmingTitle",
      "Let's try a different way": "fallbackTitle",
      "You can type a question or choose a sample below.": "fallbackStatus",
      "I'm not sure I understood.": "notUnderstood",
      "I can help with a TPA cashless query or rejection, a PM-JAY surgery quote, or a Jan Aushadhi generic match. Try one of the sample buttons.": "fallbackHelp",
      "Which surgery is the quote for?": "clarifySurgeryTitle",
      "Tell me a short procedure name, for example knee replacement, cataract, gallbladder, or hernia.": "clarifySurgeryPrompt",
      "What did the message say?": "clarifyTpaTitle",
      "Could you share one short phrase from the TPA message, such as “non-payable”, “documents”, or “waiting period”?": "clarifyTpaPrompt",
      "Did I hear that correctly?": "unclearVoiceTitle",
      "The voice input may be unclear. Confirm it or edit the words before I continue.": "unclearVoicePrompt",
      "Which amount should I compare?": "clarifyAmountQuestion",
      "Can you confirm the quote amount?": "clarifyAmountUnclear",
      "Please confirm this amount": "clarifyAmountTitle",
      "Which medicine name should I check?": "clarifyMedicineTitle",
      "Please confirm the medicine strength": "clarifyMedicineStrengthTitle",
      "I heard more than one number. Type the single total quote amount in rupees, or leave it blank to see the sample package only.": "clarifyAmountMultiple",
      "I couldn't read that amount clearly. Please type the single total quote in rupees, for example 180000.": "clarifyAmountUnclearPrompt",
      "Please type the exact brand or salt name, including the strength if you know it. I won't guess a medicine.": "clarifyMedicinePrompt",
      "I couldn't match that strength to the sample entry. Please check the label and type the exact strength.": "clarifyMedicineStrengthPrompt",
      "Microphone permission is off": "microphoneDeniedTitle",
      "Allow microphone access in your browser, or type your question instead.": "microphoneDeniedText",
      "Voice input had a problem. You can type your question or try again.": "voiceError",
      "The microphone could not start. Check browser permission or type your question.": "microphoneStartError"
    };
    if (/^I heard .+ Is that the total quote amount in rupees\?$/.test(text)) {
      return `${locale.amountConfirmPrefix || "I heard "}${text.match(/^I heard (.+?)\./)[1]}${locale.amountConfirmSuffix || ". Is that the total quote amount in rupees?"}`;
    }
    if (text.startsWith("I heard ")) {
      return `${locale.heardPrefix || "I heard: "}${text.slice(9)}${locale.heardSuffix || ". Is that correct?"}`;
    }
    const key = messageKeys[text];
    return key ? (locale[key] || text) : text;
  }

  function setState(next, title, text, icon) {
    state = next;
    ui.statusBox.dataset.state = next;
    ui.statusTitle.textContent = translateRuntime(title);
    ui.statusText.textContent = translateRuntime(text);
    ui.statusIcon.textContent = icon;
    ui.micButton.classList.toggle("listening", next === "listening");
    ui.micButton.setAttribute("aria-label", next === "listening"
      ? translate("micStop", "Stop speaking")
      : translate("micStart", "Start speaking"));
    ui.micCaption.textContent = next === "listening"
      ? translateRuntime("Listening… tap to finish")
      : translateRuntime("Tap to speak");
  }

  function stopSpeech() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  function speak(text) {
    lastSpoken = text;
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = languageConfig[ui.language.value].speech;
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  }

  function hidePanels() {
    ui.result.hidden = true;
    ui.fallback.hidden = true;
    ui.clarifyPanel.hidden = true;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  function formatRupees(value) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency", currency: "INR", maximumFractionDigits: 0
    }).format(value);
  }

  function renderParagraphs(text) {
    return `<p>${escapeHtml(text)}</p>`;
  }

  function renderList(items) {
    return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
  }

  function showResult(result) {
    hidePanels();
    ui.meaning.innerHTML = result.meaning;
    ui.matchHeading.textContent = result.matchHeading;
    ui.match.innerHTML = result.match;
    ui.next.innerHTML = renderList(result.questions);
    ui.result.hidden = false;
    setState("result", "Here is a helpful starting point", "This is sample information. Check details with the official source.", "✓");
    speak(result.spoken);
    ui.result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function showFallback(message) {
    hidePanels();
    ui.fallbackHeading.textContent = translate("notUnderstood", "I’m not sure I understood.");
    ui.fallbackText.textContent = translate("fallbackHelp", message || "Try asking about a cashless claim, a PM-JAY surgery quote, or a medicine's generic name.");
    ui.fallback.hidden = false;
    setState("fallback", "Let's try a different way", "You can type a question or choose a sample below.", "?");
  }

  function askClarification(title, prompt, value, continuation) {
    if (questionCount >= 2) {
      showFallback("I still need a little more detail. Try a sample question, or type the surgery name, medicine name and strength, or the exact claim wording.");
      return;
    }
    questionCount += 1;
    pending = continuation;
    hidePanels();
    ui.clarifyTitle.textContent = translateRuntime(title);
    ui.clarifyPrompt.textContent = translateRuntime(prompt);
    ui.confirmInput.value = value || "";
    ui.clarifyPanel.hidden = false;
    const confirming = /confirm|hear that correctly/i.test(title);
    setState(confirming ? "confirming" : "clarifying", confirming ? "Please check this" : "One quick question", prompt, confirming ? "✓" : "…");
    ui.confirmInput.focus();
    speak(prompt);
  }

  function normalize(value) {
    return value.toLocaleLowerCase().replace(/[₹,]/g, " ").replace(/[^\p{L}\p{M}\p{N}.+\u200c\u200d ]/gu, " ").replace(/\s+/g, " ").trim();
  }

  function findIncluded(text, terms) {
    return terms.find((term) => {
      const escaped = term.toLocaleLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}(?=$|[^\\p{L}\\p{N}])`, "iu").test(text);
    });
  }

  function detectIntent(text) {
    const value = normalize(text);
    if (/[పి]ఎం|పీఎం|జెఎవై|ప్రధానమంత్రి|శస్త్రచికిత్స|ఆపరేషన్|మోకాలి|కంటిశుక్లం|పిత్తాశయం/.test(value)) return "pmjay";
    if (/జన్ ఔషధి|జెనరిక్|మందు|ఔషధం|మాత్ర|మందుల/.test(value)) return "medicine";
    if (/క్యాష్|క్లెయిమ్|టిపిఎ|తిరస్క|రిజెక్ట్|నిరాకర|బీమా|పరిశీలన/.test(value)) return "tpa";
    if (/\b(pm[\s-]?jay|ayushman|surgery|operation|package|quote|estimate|cost|price)\b/i.test(value)) return "pmjay";
    if (/\b(jan aushadhi|generic|medicine|medication|tablet|capsule|mg|brand|salt)\b/i.test(value)) return "medicine";
    if (/\b(tpa|cashless|claim|rejection|rejected|denied|query|non payable|non-payable|insurance)\b/i.test(value)) return "tpa";
    return "";
  }

  function parseAmount(text) {
    const matches = text.match(/(?:₹\s*)?\b\d[\d,]*(?:\.\d{1,2})?\s*(?:lakhs?|lacs?|crores?|లక్ష(?:లు)?|కోటి|కోట్లు)?/giu) || [];
    if (!matches.length) return null;
    const numbers = matches.map((item) => {
      const value = Number(item.replace(/[₹,\s]/g, "").match(/^\d+(?:\.\d+)?/)[0]);
      const unit = item.toLocaleLowerCase();
      const multiplier = /lakh|lac|లక్ష/.test(unit) ? 100000 : /crore|కోటి/.test(unit) ? 10000000 : 1;
      return value * multiplier;
    }).filter((item) => Number.isFinite(item) && item > 0);
    return numbers.length === 1 ? numbers[0] : numbers.length > 1 ? NaN : null;
  }

  function hasRecognizedAmount(text) {
    return /(?:₹\s*)?\b\d[\d,]*(?:\.\d{1,2})?\s*(?:lakhs?|lacs?|crores?|లక్ష(?:లు)?|కోటి|కోట్లు)?/iu.test(text);
  }

  function completeTpa(text) {
    const value = normalize(text);
    const reason = referenceData.tpaReasons.find((item) => findIncluded(value, item.terms)) ||
      (/తిరస్క|రిజెక్ట్|నిరాకర/.test(value)
        ? referenceData.tpaReasons.find((item) => item.id === "general")
        : null);
    if (!reason) {
      askClarification("What did the message say?", "Could you share one short phrase from the TPA message, such as “non-payable”, “documents”, or “waiting period”?", "", (answer) => completeTpa(answer));
      return;
    }
    const locale = currentLocale();
    if (locale && !isTelugu()) {
      const meaning = reason.id === "non-payable" ? locale.resultMeaningTpa : locale.resultTpaGeneralMeaning;
      const reasonLabel = reason.id === "non-payable" ? locale.resultTpaLabel : locale.resultTpaGeneralLabel;
      const questions = reason.id === "non-payable"
        ? [locale.resultTpaAsk1, locale.resultTpaAsk2, locale.resultTpaAsk3]
        : [locale.resultTpaGeneralAsk1, locale.resultTpaGeneralAsk2, locale.resultTpaGeneralAsk3];
      showResult({
        meaning: renderParagraphs(meaning),
        matchHeading: locale.claimWordingHeading || "Claim wording",
        match: `<p><strong>${escapeHtml(reasonLabel)}</strong></p><p>${escapeHtml(locale.resultTpaNote)}</p>`,
        questions,
        spoken: `${reasonLabel}. ${meaning} ${questions[0]}`
      });
      return;
    }
    if (isTelugu()) {
      const meaning = reason.id === "non-payable"
        ? teluguUi.resultMeaningTpa
        : "మీ క్లెయిమ్ అభ్యర్థన పెండింగ్‌లో ఉండవచ్చు, అదనపు వివరాలు అడిగి ఉండవచ్చు లేదా తిరస్కరించి ఉండవచ్చు. మీ క్లెయిమ్‌ను ఈ నమూనా చూడలేదు. ఖచ్చితమైన రాతపూర్వక కారణం, క్లెయిమ్ నంబర్ అడగండి.";
      const reasonLabel = reason.id === "non-payable" ? teluguUi.resultTpaLabel : "క్యాష్‌లెస్ అభ్యర్థనకు రాతపూర్వక కారణం అడగండి";
      const questions = reason.id === "non-payable"
        ? [teluguUi.resultTpaAsk1, teluguUi.resultTpaAsk2, teluguUi.resultTpaAsk3]
        : ["ఇది கேள்வியா, நிலுவையில் உள்ளதா లేదా இறுதி నిర్ణయమా? రాతపూర్వకంగా ఇవ్వగలరా?", "క్లెయిమ్ నంబర్, పాలసీ నిబంధన ఏమిటి?", "ఆసుపత్రి వివరణ పంపగలదా లేదా తదుపరి చర్యలు చెప్పగలదా?"];
      const safeQuestions = questions.map((question) => question.replace(/கேள்வியா, நிலுவையில் உள்ளதா அல்லது இறுதி నిర్ణయமா\? /g, ""));
      showResult({
        meaning: renderParagraphs(meaning),
        matchHeading: "క్లెయిమ్ సందేశం",
        match: `<p><strong>${escapeHtml(reasonLabel)}</strong></p><p>${escapeHtml(teluguUi.resultTpaNote)}</p>`,
        questions: reason.id === "non-payable" ? questions : ["ఇది పెండింగ్‌లో ఉన్న క్లెయిమా లేదా తుది నిర్ణయమా? రాతపూర్వక కారణం ఇవ్వగలరా?", ...safeQuestions.slice(1)],
        spoken: `${reasonLabel}. ${meaning} క్లెయిమ్ నంబర్‌తో రాతపూర్వక కారణం అడగండి.`
      });
      return;
    }
    const spoken = `${reason.label}. ${reason.meaning} Ask for the exact written reason and claim reference.`;
    showResult({
      meaning: renderParagraphs(reason.meaning),
      matchHeading: "Claim wording",
      match: `<p><strong>${escapeHtml(reason.label)}</strong></p><p>Sample explanation only — no policy or claim records were checked.</p>`,
      questions: reason.questions,
      spoken
    });
  }

  function completePmjay(text, options) {
    let value = normalize(text);
    if (/మోకాలి|మోకాలు/.test(value)) value += " knee replacement";
    if (/కంటిశుక్లం|కంటి శస్త్రచికిత్స/.test(value)) value += " cataract";
    if (/పిత్తాశయం|గాల్ బ్లాడర్/.test(value)) value += " gallbladder";
    if (/హెర్నియా/.test(value)) value += " hernia";
    const packageMatch = referenceData.pmjayPackages.find((item) => findIncluded(value, item.terms));
    if (!packageMatch) {
      askClarification("Which surgery is the quote for?", "Tell me a short procedure name, for example knee replacement, cataract, gallbladder, or hernia.", "", (answer) => completePmjay(answer));
      return;
    }
    const amount = parseAmount(text);
    if (Number.isNaN(amount)) {
      askClarification("Which amount should I compare?", "I heard more than one number. Type the single total quote amount in rupees, or leave it blank to see the sample package only.", "", (answer) => completePmjay(`${packageMatch.terms[0]} ${answer}`));
      return;
    }
    if (hasRecognizedAmount(text) && amount === null) {
      askClarification("Can you confirm the quote amount?", "I couldn't read that amount clearly. Please type the single total quote in rupees, for example 180000.", "", (answer) => completePmjay(`${packageMatch.terms[0]} ${answer}`));
      return;
    }
    if (amount !== null && !(options && (options.confirmedAmount || options.skipAmountConfirmation))) {
      askClarification("Please confirm this amount", `I heard ${formatRupees(amount)}. Is that the total quote amount in rupees?`, String(amount), (answer, confirmed) => {
        completePmjay(`${packageMatch.terms[0]} ${answer}`, { confirmedAmount: confirmed || Boolean(answer) });
      });
      return;
    }
    const quote = amount;
    const delta = quote === null ? 0 : quote - packageMatch.referenceRupees;
    let comparison = `Sample reference: ${formatRupees(packageMatch.referenceRupees)}. This is not an official or guaranteed package rate.`;
    if (quote !== null) {
      comparison = `Quote heard: ${formatRupees(quote)}. Sample comparison: ${formatRupees(packageMatch.referenceRupees)}. The quote is ${delta > 0 ? `${formatRupees(delta)} above` : delta < 0 ? `${formatRupees(Math.abs(delta))} below` : "the same as"} this illustrative reference. This comparison does not establish coverage or what you owe.`;
    }
    const locale = currentLocale();
    if (locale) {
      const localizedNames = {
        "knee-replacement": locale.resultPmjayName,
        cataract: locale.resultCataractName,
        gallbladder: locale.resultGallbladderName,
        hernia: locale.resultHerniaName
      };
      const localizedName = localizedNames[packageMatch.id] || packageMatch.name;
      const deltaText = delta > 0 ? `${formatRupees(delta)} ${locale.resultPmjayHigher}` : delta < 0 ? `${formatRupees(Math.abs(delta))} ${locale.resultPmjayLower}` : locale.resultPmjaySame;
      const localizedComparison = quote === null
        ? `${locale.resultPmjayReference} ${formatRupees(packageMatch.referenceRupees)}. ${locale.resultPmjayNotOfficial}`
        : `${locale.resultPmjayQuote} ${formatRupees(quote)}. ${locale.resultPmjayReference} ${formatRupees(packageMatch.referenceRupees)}. ${deltaText} ${locale.resultPmjayCaveat}`;
      const meaning = locale.resultMeaningPmjay;
      showResult({
        meaning: renderParagraphs(meaning),
        matchHeading: locale.resultPmjayRate,
        match: `<p><strong>${escapeHtml(localizedName)}</strong></p><p>${escapeHtml(localizedComparison)}</p><p>${escapeHtml(locale.sampleReferenceNote)}</p>`,
        questions: [locale.resultPmjayAsk1, locale.resultPmjayAsk2, locale.resultPmjayAsk3],
        spoken: `${localizedName}. ${localizedComparison} ${locale.resultPmjayAsk1}`
      });
      return;
    }
    const spoken = `${packageMatch.name}. ${comparison} Ask for the exact package code and itemised inclusions.`;
    showResult({
      meaning: renderParagraphs("PM-JAY package amounts and eligibility can vary by state, hospital, and current rules. This sample cannot verify your eligibility, empanelment, or a hospital bill."),
      matchHeading: "Rate / sample comparison",
      match: `<p><strong>${escapeHtml(packageMatch.name)}</strong></p><p>${escapeHtml(comparison)}</p><p>${escapeHtml(packageMatch.note)}</p>`,
      questions: packageMatch.verify,
      spoken
    });
  }

  function findMedicine(text) {
    const value = normalize(text);
    for (const medicine of referenceData.medicines) {
      const matchedBrand = findIncluded(value, medicine.brandTerms);
      const matchedSalt = findIncluded(value, medicine.saltTerms);
      if (matchedBrand || matchedSalt) {
        const strength = findIncluded(value, [medicine.strength.toLowerCase(), medicine.strength.replace(/\s/g, "").toLowerCase()]);
        return { medicine, matchedBrand, matchedSalt, strength };
      }
    }
    return null;
  }

  function completeMedicine(text, confirmation) {
    const match = findMedicine(text);
    if (!match) {
      askClarification("Which medicine name should I check?", "Please type the exact brand or salt name, including the strength if you know it. I won't guess a medicine.", text, (answer) => completeMedicine(answer));
      return;
    }
    if (!match.strength && /\b\d+\s*(?:mg|mcg|g)\b/i.test(text)) {
      askClarification("Please confirm the medicine strength", "I couldn't match that strength to the sample entry. Please check the label and type the exact strength.", "", (answer) => completeMedicine(`${match.medicine.brand} ${answer}`));
      return;
    }
    const locale = currentLocale();
    if (locale) {
      const meaning = locale.resultMeaningMedicine;
      showResult({
        meaning: renderParagraphs(meaning),
        matchHeading: locale.medicineMatchHeading || "Rate / Generic Match",
        match: `<p><strong>${escapeHtml(locale.resultBrand)}</strong> ${escapeHtml(match.medicine.brand)}</p><p><strong>${escapeHtml(locale.resultSalt)}</strong> ${escapeHtml(match.medicine.salt)}</p><p><strong>${escapeHtml(locale.resultStrength)}</strong> ${escapeHtml(match.medicine.strength)} · ${escapeHtml(locale.resultMedicineForm)}</p><p><strong>${escapeHtml(locale.resultGeneric)}</strong> ${escapeHtml(match.medicine.generic)}</p><p>${escapeHtml(locale.resultJanAushadhi)}</p><p>${escapeHtml(locale.sampleGenericOnly)}</p>`,
        questions: [locale.resultMedicineAsk1, locale.resultMedicineAsk2, locale.resultMedicineAsk3],
        spoken: `${match.medicine.generic}. ${meaning}`
      });
      return;
    }
    const spoken = `${match.medicine.generic}. The listed sample brand is ${match.medicine.brand}. Verify the strength and form with a pharmacist before making any change.`;
    showResult({
      meaning: renderParagraphs("This is a sample brand-to-generic reference, not a prescription or a recommendation to switch. A pharmacist or prescriber should check the exact product, salt, strength, form, and patient-specific instructions."),
      matchHeading: "Rate / Generic Match",
      match: `<p><strong>Sample brand:</strong> ${escapeHtml(match.medicine.brand)}</p><p><strong>Salt / composition:</strong> ${escapeHtml(match.medicine.salt)}</p><p><strong>Strength and form:</strong> ${escapeHtml(match.medicine.strength)} · ${escapeHtml(match.medicine.form)}</p><p><strong>Generic match:</strong> ${escapeHtml(match.medicine.generic)}</p><p>${escapeHtml(match.medicine.janAushadhi)}</p>`,
      questions: [
        "Can you confirm the exact salt, strength, and dosage form from the prescription or pack?",
        "Is this exact generic suitable for this patient and their other medicines?",
        "Does the Jan Aushadhi Kendra have this same strength and form in stock?"
      ],
      spoken
    });
  }

  function processQuestion(rawText, options) {
    const text = rawText.trim();
    if (!text) {
      showFallback("I didn't receive any words. Please try again or type your question.");
      return;
    }
    hidePanels();
    lastQuestionText = text;
    ui.transcriptWrap.hidden = false;
    ui.transcript.value = text;
    ui.transcriptContinue.hidden = true;
    questionCount = options && options.followup ? questionCount + 0 : 0;
    pending = null;
    const intent = detectIntent(text);
    lastIntent = intent || lastIntent;
    if (!intent && options && options.followup && lastIntent) {
      routeIntent(lastIntent, text);
      return;
    }
    if (!intent) {
      showFallback("I can help with a TPA cashless query or rejection, a PM-JAY surgery quote, or a Jan Aushadhi generic match. Try one of the sample buttons.");
      return;
    }
    routeIntent(intent, text, options);
  }

  function routeIntent(intent, text, options) {
    if (intent === "tpa") completeTpa(text);
    else if (intent === "pmjay") completePmjay(text, options);
    else if (intent === "medicine") completeMedicine(text);
  }

  async function loadReferenceData() {
    const [referenceResponse, translationsResponse] = await Promise.all([
      fetch("/data/reference-data.json", { cache: "no-store" }),
      fetch("/data/translations.json", { cache: "no-store" })
    ]);
    if (!referenceResponse.ok) throw new Error(`Reference data request failed: ${referenceResponse.status}`);
    if (!translationsResponse.ok) throw new Error(`Translation data request failed: ${translationsResponse.status}`);
    [referenceData, additionalTranslations] = await Promise.all([
      referenceResponse.json(),
      translationsResponse.json()
    ]);
  }

  function configureRecognition() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      recognition = null;
      ui.statusText.textContent = translate("voiceUnavailable", "Voice recognition isn't available in this browser. You can still type or use a sample.");
      ui.micCaption.textContent = translate("voiceUnavailableCaption", "Voice unavailable — type below");
      ui.micButton.setAttribute("aria-label", translate("voiceUnavailableAria", "Voice input unavailable"));
      return;
    }
    recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => {
      recognitionActive = true;
      setState("listening", "I'm listening", "Say your question, then tap to finish.", "●");
    };
    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";
      let finalConfidence = null;
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (result.isFinal) {
          finalText += result[0].transcript;
          finalConfidence = result[0].confidence;
        }
        else interimText += result[0].transcript;
      }
      const heard = finalText || interimText;
      if (heard) {
        ui.transcriptWrap.hidden = false;
        ui.transcript.value = heard;
      }
      if (finalText.trim()) {
        transcriptConfidence = Number.isFinite(finalConfidence) ? finalConfidence : null;
        ui.transcriptContinue.hidden = false;
        ui.transcriptContinue.focus();
      }
    };
    recognition.onerror = (event) => {
      recognitionActive = false;
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setState("fallback", "Microphone permission is off", "Allow microphone access in your browser, or type your question instead.", "!");
      } else if (event.error !== "no-speech" && event.error !== "aborted") {
        showFallback("Voice input had a problem. You can type your question or try again.");
      }
    };
    recognition.onend = () => {
      recognitionActive = false;
      if (state === "listening") setState("idle", "Ready when you are", "Tap the mic, or type your question below.", "✦");
    };
  }

  function startListening() {
    if (!recognition || recognitionActive) return;
    stopSpeech();
    transcriptConfidence = null;
    ui.transcript.value = "";
    ui.transcriptContinue.hidden = true;
    ui.transcriptWrap.hidden = true;
    recognition.lang = languageConfig[ui.language.value].speech;
    try {
      recognition.start();
    } catch (error) {
      if (error.name === "InvalidStateError") return;
      showFallback("The microphone could not start. Check browser permission or type your question.");
    }
  }

  function stopListening() {
    if (recognition && recognitionActive) recognition.stop();
  }

  ui.micButton.addEventListener("pointerdown", (event) => {
    if (!recognition) return;
    holdActive = true;
    suppressClick = true;
    pointerWasListening = recognitionActive;
    pointerDownAt = Date.now();
    ui.micButton.setPointerCapture(event.pointerId);
    if (!pointerWasListening) startListening();
  });
  ui.micButton.addEventListener("pointerup", () => {
    if (!holdActive) return;
    holdActive = false;
    if (pointerWasListening || Date.now() - pointerDownAt >= 350) stopListening();
  });
  ui.micButton.addEventListener("pointercancel", () => {
    holdActive = false;
    suppressClick = false;
    stopListening();
  });
  ui.micButton.addEventListener("click", () => {
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    if (state === "listening") stopListening();
    else startListening();
  });
  ui.form.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = ui.input.value;
    const followup = ui.input.dataset.followup === "true";
    ui.input.dataset.followup = "";
    ui.input.value = "";
    processQuestion(question, { followup });
  });
  ui.transcriptContinue.addEventListener("click", () => {
    const text = ui.transcript.value.trim();
    if (transcriptConfidence !== null && transcriptConfidence < 0.55) {
      ui.transcriptContinue.hidden = true;
      askClarification("Did I hear that correctly?", "The voice input may be unclear. Confirm it or edit the words before I continue.", text, (answer) => processQuestion(answer));
      return;
    }
    processQuestion(text);
  });
  document.querySelectorAll(".sample-button").forEach((button) => {
    button.addEventListener("click", () => processQuestion(button.dataset.sample));
  });
  ui.confirmButton.addEventListener("click", () => {
    const answer = ui.confirmInput.value.trim();
    const continuation = pending;
    ui.clarifyPanel.hidden = true;
    if (!answer && state !== "clarifying") return;
    if (continuation) continuation(answer, true);
  });
  ui.editButton.addEventListener("click", () => {
    const answer = ui.confirmInput.value.trim();
    const continuation = pending;
    ui.clarifyPanel.hidden = true;
    if (!answer) {
      showFallback("Please enter a short answer so I can continue.");
      return;
    }
    if (continuation) continuation(answer, false);
  });
  ui.languageFallbackButton.addEventListener("click", () => {
    ui.language.focus();
    ui.statusText.textContent = translate("languageFallbackStatus", "Choose a language above, then repeat or type your question.");
  });
  ui.repeat.addEventListener("click", () => speak(lastSpoken));
  ui.followup.addEventListener("click", () => {
    ui.input.focus();
    ui.input.dataset.followup = "true";
    ui.input.placeholder = lastIntent === "medicine"
      ? translate("followupMedicinePlaceholder", "Ask about the salt, strength, or what to verify…")
      : translate("followupPlaceholder", "Ask a follow-up about this result…");
    ui.statusText.textContent = translate("followupStatus", "Ask one follow-up. I’ll use the same helper if your question is brief.");
  });
  ui.newCheck.addEventListener("click", resetApp);
  ui.fallbackRetry.addEventListener("click", () => {
    ui.input.focus();
    ui.statusText.textContent = translate("retryStatus", "Try speaking again, typing, or choosing a sample.");
  });
  ui.language.addEventListener("change", () => {
    if (recognition) recognition.lang = languageConfig[ui.language.value].speech;
    const rerenderResult = !ui.result.hidden && Boolean(lastQuestionText);
    localizeInterface();
    if (rerenderResult) processQuestion(lastQuestionText, { skipAmountConfirmation: true });
    if (ui.language.value === "other") {
      ui.statusText.textContent = "Other dialects and code-switching may work best with English fallback or text input. Medical terms and amounts are checked before use.";
    } else {
      ui.input.placeholder = translate("inputPlaceholder", "Example: Why was my cashless claim queried?");
    }
  });
  ui.input.addEventListener("input", () => {
    ui.input.placeholder = translate("inputPlaceholder", "Example: Why was my cashless claim queried?");
  });

  function resetApp() {
    stopSpeech();
    hidePanels();
    ui.transcriptWrap.hidden = true;
    ui.transcript.value = "";
    ui.transcriptContinue.hidden = true;
    transcriptConfidence = null;
    ui.input.value = "";
    ui.input.dataset.followup = "";
    ui.confirmInput.value = "";
    questionCount = 0;
    pending = null;
    lastIntent = "";
    lastQuestionText = "";
    setState("idle", "Ready when you are", "Tap the mic, or type your question below.", "✦");
    ui.input.placeholder = translate("inputPlaceholder", "Example: Why was my cashless claim queried?");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  loadReferenceData().then(() => {
    localizeInterface();
    configureRecognition();
  }).catch((error) => {
    console.error("Could not load local reference data.", error);
    showFallback("Sample reference data could not be loaded. Refresh the page and try again.");
  });
})();
