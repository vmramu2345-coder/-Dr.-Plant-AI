import React, { useState, useEffect, useCallback } from 'react';
import {
  Bot, Globe, RotateCcw, Volume2, Upload, ScanLine, Activity,
  CheckCircle, AlertTriangle, Target, Download, Camera
} from 'lucide-react';
import { fetchExpoStats, scanPlantImage } from './services/api';
import PlantScanner from './components/PlantScanner';
import DiagnosisResult, { KeyPointText } from './components/DiagnosisResult';

// Complete Multilingual UI Translation Dictionary
const UI_TEXT = {
  en: {
    appName: "Dr. Plant AI",
    badge: "Expo Pro",
    subTitle: "Instant AI Diagnostics & Multilingual Treatment Plan",
    newScan: "New Scan",
    none: "None",
    targetType: "Target Type",
    leaf: "Leaf",
    stem: "Stem",
    root: "Root",
    flower: "Flower",
    fruit: "Fruit",
    seed: "Seed",
    all: "All visible parts",
    allInOne: "All-in-One",
    allInOneReady: "All-in-One is ready. Upload or capture any plant image to get a diagnosis and care plan.",
    selectCategory: "Select a category",
    coverageTitle: "Supported Plant Coverage",
    crops: "Crops",
    cropsExamples: "Rice, wheat, cotton, chilli, tomato, maize, etc.",
    trees: "Trees",
    treesExamples: "Mango, neem, coconut, banana, guava, etc.",
    plants: "Plants",
    plantsExamples: "Indoor, garden, medicinal and ornamental plants.",
    seeds: "Seeds",
    seedsExamples: "Rice, wheat, cotton, chilli, tomato, maize and vegetable seeds.",
    seedBenefitsTitle: "Seed benefits and uses",
    soilSuitabilityNote: "Soil guidance is general. Confirm local requirements with a soil test or seed supplier.",
    seedModeTitle: "Seed analysis mode",
    seedHealthMode: "Standard seed scan",
    seedGradingMode: "Seed Grading and Quality Assessment",
    runSeedGrading: "Run quality assessment",
    seedGradingPrompt: "Run the visual grading assessment to see seed-quality findings here.",
    seedScanRequired: "Select a seed scan to assess seed grade and visible quality.",
    seedImageRequired: "Upload or capture a seed image to begin the grading assessment.",
    selectSeedScan: "Select seed scan",
    seedGradeTitle: "Visual seed grade",
    seedQualityTitle: "Quality assessment",
    seedGradingNote: "This is a visual estimate only. Germination, viability, moisture, genetic purity, and certified grade require proper testing.",
    plantParts: "Plant parts",
    plantPartsExamples: "Leaves, stems, roots, flowers and fruits.",
    selectOption: "Select an option",
    scans: "Total Scans",
    healthy: "Healthy",
    diseased: "Diseased",
    accuracy: "Accuracy Rate",
    scanTitle: "Ready to Scan",
    scanSub: "Open live camera or upload a photo to start AI diagnosis",
    openCamera: "Open Camera",
    captureBtn: "Capture & Analyze",
    chooseFile: "Choose File",
    scanning: "Analyzing Image...",
    docHeader: "AI Doctor Diagnostics",
    docPlaceholder: "Run a plant scan to hear the AI diagnosis and treatment summary read aloud...",
    speciesLabel: "Plant Species",
    noTargetScanned: "No Target Scanned",
    statusReady: "Ready",
    listenSummary: "Listen Summary",
    downloadPdf: "Download Diagnostic PDF",
    treatmentTitle: "Recommended Treatment & Care",
    water: "Watering Schedule",
    soil: "Soil",
    organic: "Organic Solution",
    chemical: "Chemical Spray",
    chemicalName: "Active ingredient",
    chemicalProductNote: "Example product image only—not an endorsement. Use only if locally registered and labeled for this crop and target.",
    propiconazoleImageAlt: "Example Propicon Propiconazole 25% EC fungicide bottle",
    prevention: "Prevention",
    noData: "No scan data available",
    closeCam: "Close Camera"
  },
  te: {
    appName: "డాక్టర్ ప్లాంట్ AI",
    badge: "ఎక్స్‌పో ప్రో",
    subTitle: "క్షణాల్లో AI రోగ నిర్ధారణ & బహుభాషా చికిత్స ప్రణాళిక",
    newScan: "కొత్త స్కాన్",
    none: "ఏదీ లేదు",
    targetType: "లక్ష్యం ఎంచుకోండి",
    leaf: "ఆకు",
    stem: "కాండం",
    root: "వేరు",
    flower: "పువ్వు",
    fruit: "పండు",
    all: "కనిపించే అన్ని భాగాలు",
    allInOne: "అన్నీ ఒకే జాబితాలో",
    allInOneReady: "ఆల్-ఇన్-వన్ సిద్ధంగా ఉంది. రోగ నిర్ధారణ మరియు సంరక్షణ ప్రణాళిక కోసం ఏదైనా మొక్క చిత్రాన్ని అప్‌లోడ్ చేయండి లేదా తీయండి.",
    selectCategory: "వర్గాన్ని ఎంచుకోండి",
    coverageTitle: "సహాయక మొక్కల కవరేజ్",
    crops: "పంటలు",
    cropsExamples: "వరి, గోధుమ, పత్తి, మిరప, టమాటా, మొక్కజొన్న మొదలైనవి.",
    trees: "చెట్లు",
    treesExamples: "మామిడి, వేప, కొబ్బరి, అరటి, జామ మొదలైనవి.",
    plants: "మొక్కలు",
    plantsExamples: "ఇండోర్, గార్డెన్, ఔషధ మరియు అలంకరణ మొక్కలు.",
    seedBenefitsTitle: "విత్తన ప్రయోజనాలు మరియు ఉపయోగాలు",
    soilSuitabilityNote: "నేల సమాచారం సాధారణ మార్గదర్శకం మాత్రమే. నేల పరీక్ష లేదా విత్తన సరఫరాదారుతో నిర్ధారించండి.",
    seedModeTitle: "విత్తన విశ్లేషణ విధానం",
    seedHealthMode: "సాధారణ విత్తన స్కాన్",
    seedGradingMode: "విత్తన గ్రేడింగ్ మరియు నాణ్యత అంచనా",
    runSeedGrading: "నాణ్యత అంచనాను ప్రారంభించండి",
    seedGradingPrompt: "విత్తన నాణ్యత దృశ్య అంచనాను ఇక్కడ చూడటానికి గ్రేడింగ్‌ను ప్రారంభించండి.",
    seedScanRequired: "విత్తన గ్రేడ్ మరియు కనిపించే నాణ్యతను అంచనా వేయడానికి విత్తన స్కాన్‌ను ఎంచుకోండి.",
    seedImageRequired: "గ్రేడింగ్ అంచనాను ప్రారంభించడానికి విత్తన చిత్రాన్ని అప్‌లోడ్ చేయండి లేదా తీయండి.",
    selectSeedScan: "విత్తన స్కాన్ ఎంచుకోండి",
    seedGradeTitle: "దృశ్య విత్తన గ్రేడ్",
    seedQualityTitle: "నాణ్యత అంచనా",
    seedGradingNote: "ఇది దృశ్య అంచనా మాత్రమే. మొలక శాతం, జీవశక్తి, తేమ, జన్యు స్వచ్ఛత, అధికారిక గ్రేడ్‌ను నిర్ధారించడానికి పరీక్షలు అవసరం.",
    plantParts: "మొక్క భాగాలు",
    plantPartsExamples: "ఆకులు, కాండాలు, వేర్లు, పువ్వులు మరియు పండ్లు.",
    selectOption: "ఒక ఎంపికను ఎంచుకోండి",
    scans: "మొత్తం స్కాన్‌లు",
    healthy: "ఆరోగ్యకరమైనవి",
    diseased: "వ్యాధిగ్రస్తులు",
    accuracy: "ఖచ్చితత్వ రేటు",
    scanTitle: "స్కాన్ చేయడానికి సిద్ధంగా ఉంది",
    scanSub: "లైవ్ కెమెరా తెరిచి లేదా ఫోటోను అప్‌లోడ్ చేసి స్కాన్ చేయండి",
    openCamera: "కెమెరా తెరవండి",
    captureBtn: "ఫోటో తీసి విశ్లేషించండి",
    chooseFile: "ఫైల్‌ని ఎంచుకోండి",
    scanning: "విశ్లేషిస్తోంది...",
    docHeader: "AI డాక్టర్ రోగనిర్ధారణ",
    docPlaceholder: "AI రోగనిర్ధారణ మరియు చికిత్స వినడానికి ఒక మొక్కను స్కాన్ చేయండి...",
    speciesLabel: "మొక్క రకం / పేరు",
    noTargetScanned: "ఏదీ స్కాన్ చేయలేదు",
    statusReady: "సిద్ధంగా ఉంది",
    listenSummary: "వాయిస్ వినండి",
    downloadPdf: "డయాగ్నోస్టిక్ PDF డౌన్‌లోడ్ చేయండి",
    treatmentTitle: "సిఫార్సు చేసిన చికిత్స & సంరక్షణ",
    water: "నీటి షెడ్యూల్",
    soil: "నేల",
    organic: "సేంద్రీయ పరిష్కారం",
    chemical: "రసాయన పిచికారీ",
    chemicalName: "క్రియాశీల పదార్థం",
    chemicalProductNote: "ఇది ఉదాహరణ ఉత్పత్తి చిత్రం మాత్రమే; సిఫార్సు లేదా ఆమోదం కాదు. స్థానికంగా నమోదు చేయబడి, ఈ పంట మరియు సమస్యకు లేబుల్ చేసినప్పుడు మాత్రమే ఉపయోగించండి.",
    prevention: "నివారణ చర్యలు",
    noData: "స్కాన్ డేటా అందుబాటులో లేదు",
    closeCam: "కెమెరా మూసివేయండి"
  },
  hi: {
    appName: "डॉ. प्लांट AI",
    badge: "एक्सपो प्रो",
    subTitle: "तत्काल AI निदान और बहुभाषी उपचार योजना",
    newScan: "नया स्कैन",
    none: "कोई नहीं",
    targetType: "लक्ष्य चुनें",
    leaf: "पत्ती",
    stem: "तना",
    root: "जड़",
    flower: "फूल",
    fruit: "फल",
    all: "दिखाई देने वाले सभी भाग",
    allInOne: "सभी एक ही सूची में",
    allInOneReady: "ऑल-इन-वन तैयार है। निदान और देखभाल योजना के लिए किसी भी पौधे की तस्वीर अपलोड करें या लें।",
    selectCategory: "श्रेणी चुनें",
    coverageTitle: "समर्थित पौधों का कवरेज",
    crops: "फसलें",
    cropsExamples: "धान, गेहूं, कपास, मिर्च, टमाटर, मक्का आदि.",
    trees: "पेड़",
    treesExamples: "आम, नीम, नारियल, केला, अमरूद आदि.",
    plants: "पौधे",
    plantsExamples: "घर के अंदर, बगीचे, औषधीय और सजावटी पौधे.",
    seedBenefitsTitle: "बीज के लाभ और उपयोग",
    soilSuitabilityNote: "मिट्टी की जानकारी सामान्य मार्गदर्शन है। मिट्टी की जांच या बीज आपूर्तिकर्ता से पुष्टि करें।",
    seedModeTitle: "बीज विश्लेषण मोड",
    seedHealthMode: "सामान्य बीज स्कैन",
    seedGradingMode: "बीज ग्रेडिंग और गुणवत्ता मूल्यांकन",
    runSeedGrading: "गुणवत्ता मूल्यांकन चलाएं",
    seedGradingPrompt: "बीज की दृश्य गुणवत्ता जांच यहां देखने के लिए ग्रेडिंग शुरू करें।",
    seedScanRequired: "बीज ग्रेड और दिखाई देने वाली गुणवत्ता का आकलन करने के लिए बीज स्कैन चुनें।",
    seedImageRequired: "ग्रेडिंग मूल्यांकन शुरू करने के लिए बीज की तस्वीर अपलोड करें या लें।",
    selectSeedScan: "बीज स्कैन चुनें",
    seedGradeTitle: "दृश्य बीज ग्रेड",
    seedQualityTitle: "गुणवत्ता मूल्यांकन",
    seedGradingNote: "यह केवल दृश्य अनुमान है। अंकुरण, जीवनक्षमता, नमी, आनुवंशिक शुद्धता और प्रमाणित ग्रेड के लिए उचित परीक्षण आवश्यक हैं।",
    plantParts: "पौधे के भाग",
    plantPartsExamples: "पत्तियां, तना, जड़ें, फूल और फल.",
    selectOption: "एक विकल्प चुनें",
    scans: "कुल स्कैन",
    healthy: "स्वस्थ",
    diseased: "रोगग्रस्त",
    accuracy: "सटीकता दर",
    scanTitle: "स्कैन करने के लिए तैयार",
    scanSub: "AI निदान शुरू करने के लिए लाइव कैमरा खोलें या फोटो अपलोड करें",
    openCamera: "कैमरा खोलें",
    captureBtn: "फोटो लें और विश्लेषण करें",
    chooseFile: "फ़ाइल चुनें",
    scanning: "विश्लेषण हो रहा है...",
    docHeader: "AI डॉक्टर निदान",
    docPlaceholder: "AI निदान और उपचार सुनने के लिए पौधे का स्कैन चलाएं...",
    speciesLabel: "पौधे की प्रजाति",
    noTargetScanned: "कोई स्कैन नहीं हुआ",
    statusReady: "तैयार है",
    listenSummary: "सारांश सुनें",
    downloadPdf: "निदान PDF डाउनलोड करें",
    treatmentTitle: "अनुशंसित उपचार और देखभाल",
    water: "पानी देने का समय",
    soil: "मिट्टी",
    organic: "जैविक समाधान",
    chemical: "रासायनिक छिड़काव",
    chemicalName: "सक्रिय घटक",
    chemicalProductNote: "यह केवल उदाहरण उत्पाद की तस्वीर है, समर्थन नहीं। इसका उपयोग तभी करें जब यह स्थानीय रूप से पंजीकृत हो और इस फसल व समस्या के लिए लेबल किया गया हो।",
    prevention: "बचाव के उपाय",
    noData: "कोई स्कैन डेटा उपलब्ध नहीं है",
    closeCam: "कैमरा बंद करें"
  },
  ta: {
    appName: "டாக்டர் பிளான்ட் AI",
    badge: "எக்ஸ்போ புரோ",
    subTitle: "உடனடி AI நோய் கண்டறிதல் மற்றும் பலமொழி சிகிச்சை திட்டம்",
    newScan: "புதிய ஸ்கேன்",
    none: "எதுவுமில்லை",
    targetType: "இலக்கு வகை",
    leaf: "இலை",
    stem: "தண்டு",
    root: "வேர்",
    flower: "பூ",
    fruit: "பழம்",
    all: "காணக்கூடிய அனைத்து பாகங்களும்",
    allInOne: "அனைத்தும் ஒரே பட்டியலில்",
    allInOneReady: "ஆல்-இன்-ஒன் தயார். நோய் கண்டறிதல் மற்றும் பராமரிப்பு திட்டத்திற்கு எந்த தாவரப் படத்தையும் பதிவேற்றவும் அல்லது எடுக்கவும்.",
    selectCategory: "வகையைத் தேர்ந்தெடுக்கவும்",
    coverageTitle: "ஆதரிக்கப்படும் தாவரங்கள்",
    crops: "பயிர்கள்",
    cropsExamples: "நெல், கோதுமை, பருத்தி, மிளகாய், தக்காளி, சோளம் போன்றவை.",
    trees: "மரங்கள்",
    treesExamples: "மாமரம், வேம்பு, தென்னை, வாழை, கொய்யா போன்றவை.",
    plants: "தாவரங்கள்",
    plantsExamples: "உள்தோட்டம், தோட்டம், மருத்துவ மற்றும் அலங்காரத் தாவரங்கள்.",
    seedBenefitsTitle: "விதையின் நன்மைகள் மற்றும் பயன்பாடுகள்",
    soilSuitabilityNote: "மண் தகவல் பொதுவான வழிகாட்டுதல் மட்டுமே. மண் பரிசோதனை அல்லது விதை வழங்குநரிடம் உறுதிப்படுத்தவும்.",
    seedModeTitle: "விதை பகுப்பாய்வு முறை",
    seedHealthMode: "வழக்கமான விதை ஸ்கேன்",
    seedGradingMode: "விதை தரப்படுத்தல் மற்றும் தர மதிப்பீடு",
    runSeedGrading: "தர மதிப்பீட்டை தொடங்கு",
    seedGradingPrompt: "விதையின் காட்சி தர மதிப்பீட்டை இங்கே காண தரப்படுத்தலை தொடங்கவும்.",
    seedScanRequired: "விதை தரத்தையும் கண்ணுக்குத் தெரியும் தரத்தையும் மதிப்பிட விதை ஸ்கேனைத் தேர்ந்தெடுக்கவும்.",
    seedImageRequired: "தர மதிப்பீட்டைத் தொடங்க விதைப் படத்தைப் பதிவேற்றவும் அல்லது எடுக்கவும்.",
    selectSeedScan: "விதை ஸ்கேனைத் தேர்ந்தெடு",
    seedGradeTitle: "காட்சி விதை தரம்",
    seedQualityTitle: "தர மதிப்பீடு",
    seedGradingNote: "இது காட்சி அடிப்படையிலான மதிப்பீடு மட்டுமே. முளைப்பு, உயிர்த்திறன், ஈரப்பதம், மரபணுத் தூய்மை மற்றும் சான்றளிக்கப்பட்ட தரத்திற்கு சோதனை அவசியம்.",
    plantParts: "தாவரப் பகுதிகள்",
    plantPartsExamples: "இலைகள், தண்டுகள், வேர்கள், பூக்கள் மற்றும் பழங்கள்.",
    selectOption: "ஒரு விருப்பத்தைத் தேர்ந்தெடுக்கவும்",
    scans: "மொத்த ஸ்கேன்கள்",
    healthy: "ஆரோக்கியமானது",
    diseased: "பாதிக்கப்பட்டது",
    accuracy: "துல்லிய விகிதம்",
    scanTitle: "ஸ்கேன் செய்ய தயார்",
    scanSub: "கேமராவை திறக்கவும் அல்லது புகைப்படத்தை பதிவேற்றவும்",
    openCamera: "கேமராவை திற",
    captureBtn: "படம் எடுத்து பகுப்பாய்வு செய்",
    chooseFile: "கோப்பைத் தேர்ந்தெடு",
    scanning: "ஆராய்கிறது...",
    docHeader: "AI மருத்துவர் கண்டறிதல்",
    docPlaceholder: "AI நோய் கண்டறிதலைக் கேட்க தாவரத்தை ஸ்கேன் செய்யவும்...",
    speciesLabel: "தாவர வகை",
    noTargetScanned: "எதுவும் ஸ்கேன் செய்யப்படவில்லை",
    statusReady: "தயார்",
    listenSummary: "குரல் கேட்க",
    downloadPdf: "PDF பதிவிறக்கவும்",
    treatmentTitle: "பரிந்துரைக்கப்பட்ட சிகிச்சை & பராமரிப்பு",
    water: "நீர்ப்பாசன அட்டவணை",
    soil: "மண்",
    organic: "இயற்கை தீர்வு",
    chemical: "ரசாயன தெளிப்பு",
    chemicalName: "செயல்படும் மூலப்பொருள்",
    chemicalProductNote: "இது எடுத்துக்காட்டு தயாரிப்பின் படம் மட்டுமே; பரிந்துரை அல்லது ஒப்புதல் அல்ல. உள்ளூரில் பதிவு செய்யப்பட்டு, இந்தப் பயிர் மற்றும் பிரச்சினைக்கான லேபிள் இருந்தால் மட்டுமே பயன்படுத்தவும்.",
    prevention: "தடுப்பு முறைகள்",
    noData: "தரவு எதுவும் இல்லை",
    closeCam: "கேமராவை மூடு"
  },
  kn: {
    appName: "ಡಾ. ಪ್ಲಾಂಟ್ AI",
    badge: "ಎಕ್ಸ್‌ಪೋ ಪ್ರೊ",
    subTitle: "ತಕ್ಷಣದ AI ರೋಗನಿರ್ಣಯ ಮತ್ತು ಬಹುಭಾಷಾ ಚಿಕಿತ್ಸಾ ಯೋಜನೆ",
    newScan: "ಹೊಸ ಸ್ಕ್ಯಾನ್",
    none: "ಯಾವುದೂ ಇಲ್ಲ",
    targetType: "ಗುರಿ ಆಯ್ಕೆಮಾಡಿ",
    leaf: "ಎಲೆ",
    stem: "ಕಾಂಡ",
    root: "ಬೇರು",
    flower: "ಹೂವು",
    fruit: "ಹಣ್ಣು",
    all: "ಕಾಣುವ ಎಲ್ಲಾ ಭಾಗಗಳು",
    allInOne: "ಎಲ್ಲವೂ ಒಂದೇ ಪಟ್ಟಿಯಲ್ಲಿ",
    allInOneReady: "ಆಲ್-ಇನ್-ಒನ್ ಸಿದ್ಧವಾಗಿದೆ. ರೋಗನಿರ್ಣಯ ಮತ್ತು ಆರೈಕೆ ಯೋಜನೆಗಾಗಿ ಯಾವುದೇ ಸಸ್ಯದ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಸೆರೆಹಿಡಿಯಿರಿ.",
    selectCategory: "ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    coverageTitle: "ಬೆಂಬಲಿತ ಸಸ್ಯ ವ್ಯಾಪ್ತಿ",
    crops: "ಬೆಳೆಗಳು",
    cropsExamples: "ಅಕ್ಕಿ, ಗೋಧಿ, ಹತ್ತಿ, ಮೆಣಸಿನಕಾಯಿ, ಟೊಮೇಟೊ, ಜೋಳ ಇತ್ಯಾದಿ.",
    trees: "ಗಿಡಗಳು",
    treesExamples: "ಮಾವು, ಬೇವು, ತೆಂಗು, ಬಾಳೆಹಣ್ಣು, ಪೇರಲ ಇತ್ಯಾದಿ.",
    plants: "ಸಸ್ಯಗಳು",
    plantsExamples: "ಒಳಾಂಗಣ, ತೋಟ, ಔಷಧೀಯ ಮತ್ತು ಅಲಂಕಾರಿಕ ಸಸ್ಯಗಳು.",
    seedBenefitsTitle: "ಬೀಜದ ಪ್ರಯೋಜನಗಳು ಮತ್ತು ಬಳಕೆಗಳು",
    soilSuitabilityNote: "ಮಣ್ಣಿನ ಮಾಹಿತಿ ಸಾಮಾನ್ಯ ಮಾರ್ಗದರ್ಶನ ಮಾತ್ರ. ಮಣ್ಣಿನ ಪರೀಕ್ಷೆ ಅಥವಾ ಬೀಜ ಪೂರೈಕೆದಾರರಿಂದ ದೃಢೀಕರಿಸಿ.",
    seedModeTitle: "ಬೀಜ ವಿಶ್ಲೇಷಣೆ ವಿಧಾನ",
    seedHealthMode: "ಸಾಮಾನ್ಯ ಬೀಜ ಸ್ಕ್ಯಾನ್",
    seedGradingMode: "ಬೀಜ ಶ್ರೇಣೀಕರಣ ಮತ್ತು ಗುಣಮಟ್ಟ ಮೌಲ್ಯಮಾಪನ",
    runSeedGrading: "ಗುಣಮಟ್ಟ ಮೌಲ್ಯಮಾಪನ ಆರಂಭಿಸಿ",
    seedGradingPrompt: "ಬೀಜದ ದೃಶ್ಯ ಗುಣಮಟ್ಟದ ಫಲಿತಾಂಶಗಳನ್ನು ಇಲ್ಲಿ ನೋಡಲು ಶ್ರೇಣೀಕರಣ ಆರಂಭಿಸಿ.",
    seedScanRequired: "ಬೀಜದ ಶ್ರೇಣಿ ಮತ್ತು ಕಾಣುವ ಗುಣಮಟ್ಟವನ್ನು ಅಂದಾಜಿಸಲು ಬೀಜ ಸ್ಕ್ಯಾನ್ ಆಯ್ಕೆಮಾಡಿ.",
    seedImageRequired: "ಶ್ರೇಣೀಕರಣ ಮೌಲ್ಯಮಾಪನ ಪ್ರಾರಂಭಿಸಲು ಬೀಜದ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಸೆರೆಹಿಡಿಯಿರಿ.",
    selectSeedScan: "ಬೀಜ ಸ್ಕ್ಯಾನ್ ಆಯ್ಕೆಮಾಡಿ",
    seedGradeTitle: "ದೃಶ್ಯ ಬೀಜ ಶ್ರೇಣಿ",
    seedQualityTitle: "ಗುಣಮಟ್ಟ ಮೌಲ್ಯಮಾಪನ",
    seedGradingNote: "ಇದು ದೃಶ್ಯ ಅಂದಾಜು ಮಾತ್ರ. ಮೊಳಕೆ, ಜೀವಶಕ್ತಿ, ತೇವಾಂಶ, ಆನುವಂಶಿಕ ಶುದ್ಧತೆ ಮತ್ತು ಪ್ರಮಾಣಿತ ಶ್ರೇಣಿಗೆ ಪರೀಕ್ಷೆ ಅಗತ್ಯ.",
    plantParts: "ಸಸ್ಯ ಭಾಗಗಳು",
    plantPartsExamples: "ಎಲೆಗಳು, ಕಾಂಡಗಳು, ಬೇರುಗಳು, ಹೂಗಳು ಮತ್ತು ಹಣ್ಣುಗಳು.",
    selectOption: "ಒಂದು ಆಯ್ಕೆಯನ್ನು ಆರಿಸಿ",
    scans: "ಒಟ್ಟು ಸ್ಕ್ಯಾನ್‌ಗಳು",
    healthy: "ಆರೋಗ್ಯಕರ",
    diseased: "ರೋಗಗ್ರಸ್ತ",
    accuracy: "ನಿಖರತೆ ದರ",
    scanTitle: "ಸ್ಕ್ಯಾನ್ ಮಾಡಲು ಸಿದ್ಧವಾಗಿದೆ",
    scanSub: "ಕ್ಯಾಮೆರಾ ತೆರೆಯಿರಿ ಅಥವಾ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    openCamera: "ಕ್ಯಾಮೆರಾ ತೆರೆಯಿರಿ",
    captureBtn: "ಫೋಟೋ ತೆಗೆದು ವಿಶ್ಲೇಷಿಸಿ",
    chooseFile: "ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ",
    scanning: "ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...",
    docHeader: "AI ವೈದ್ಯರ ರೋಗನಿರ್ಣಯ",
    docPlaceholder: "AI ವಿವರಣೆ ಕೇಳಲು ಸಸ್ಯವನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ...",
    speciesLabel: "ಸಸ್ಯದ ತಳಿ",
    noTargetScanned: "ಯಾವುದೇ ಸ್ಕ್ಯಾನ್ ಆಗಿಲ್ಲ",
    statusReady: "ಸಿದ್ಧವಾಗಿದೆ",
    listenSummary: "ಧ್ವನಿ ಕೇಳಿ",
    downloadPdf: "PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    treatmentTitle: "ಶಿಫಾರಸು ಮಾಡಿದ ಚಿಕಿತ್ಸೆ ಮತ್ತು ಆರೈಕೆ",
    water: "ನೀರಿನ ವೇಳಾಪಟ್ಟಿ",
    soil: "ಮಣ್ಣು",
    organic: "ಸಾವಯವ ಪರಿಹಾರ",
    chemical: "ರಾಸಾಯನಿಕ ಸಿಂಪಡಣೆ",
    chemicalName: "ಸಕ್ರಿಯ ಘಟಕ",
    chemicalProductNote: "ಇದು ಉದಾಹರಣೆ ಉತ್ಪನ್ನದ ಚಿತ್ರ ಮಾತ್ರ; ಅನುಮೋದನೆ ಅಥವಾ ಶಿಫಾರಸು ಅಲ್ಲ. ಸ್ಥಳೀಯವಾಗಿ ನೋಂದಾಯಿತವಾಗಿದ್ದು, ಈ ಬೆಳೆ ಮತ್ತು ಸಮಸ್ಯೆಗೆ ಲೇಬಲ್ ಇದ್ದರೆ ಮಾತ್ರ ಬಳಸಿ.",
    prevention: "ತಡೆಗಟ್ಟುವಿಕೆ",
    noData: "ಯಾವುದೇ ಮಾಹಿತಿ ಇಲ್ಲ",
    closeCam: "ಕ್ಯಾಮೆರಾ ಮುಚ್ಚಿ"
  },
  ml: {
    appName: "ഡോ. പ്ലാന്റ് AI",
    badge: "എക്സ്പോ പ്രോ",
    subTitle: "തൽക്ഷണ AI രോഗനിർണ്ണയവും ചികിത്സാ പദ്ധതിയും",
    newScan: "പുതിയ സ്കാൻ",
    none: "ഒന്നുമില്ല",
    targetType: "ലക്ഷ്യം തിരഞ്ഞെടുക്കുക",
    leaf: "ഇല",
    stem: "തണ്ട്",
    root: "വേര്",
    flower: "പൂവ്",
    fruit: "പഴം",
    all: "കാണുന്ന എല്ലാ ഭാഗങ്ങളും",
    allInOne: "എല്ലാം ഒരേ പട്ടികയിൽ",
    allInOneReady: "ഓൾ-ഇൻ-വൺ തയ്യാറാണ്. രോഗനിർണയത്തിനും പരിചരണ പദ്ധതിക്കും ഏതെങ്കിലും ചെടിയുടെ ചിത്രം അപ്‌ലോഡ് ചെയ്യുകയോ പകർത്തുകയോ ചെയ്യുക.",
    selectCategory: "വിഭാഗം തിരഞ്ഞെടുക്കുക",
    coverageTitle: "പിന്തുണയ്ക്കുന്ന സസ്യങ്ങൾ",
    crops: "വിളകൾ",
    cropsExamples: "നേൽ, ഗോതമ്പ്, പരുത്തി, മുളക്, തക്കാളി, ചോളം.",
    trees: "വൃക്ഷങ്ങൾ",
    treesExamples: "മാവ്, വേപ്പം, തേങ്ങ, വാഴ, പേര മരം.",
    plants: "സസ്യങ്ങൾ",
    plantsExamples: "ഉപരിതല, തോട്ടം, ഔഷധ, അലങ്കാര സസ്യങ്ങൾ.",
    seedBenefitsTitle: "വിത്തിന്റെ ഗുണങ്ങളും ഉപയോഗങ്ങളും",
    soilSuitabilityNote: "മണ്ണിനെക്കുറിച്ചുള്ള നിർദേശം പൊതുവായതാണ്. മണ്ണ് പരിശോധനയിലൂടെയോ വിത്ത് വിതരണക്കാരനിലൂടെയോ ഉറപ്പാക്കുക.",
    seedModeTitle: "വിത്ത് വിശകലന രീതി",
    seedHealthMode: "സാധാരണ വിത്ത് സ്കാൻ",
    seedGradingMode: "വിത്ത് ഗ്രേഡിംഗും ഗുണനിലവാര വിലയിരുത്തലും",
    runSeedGrading: "ഗുണനിലവാര വിലയിരുത്തൽ ആരംഭിക്കുക",
    seedGradingPrompt: "വിത്തിന്റെ ദൃശ്യ ഗുണനിലവാര ഫലം ഇവിടെ കാണാൻ ഗ്രേഡിംഗ് ആരംഭിക്കുക.",
    seedScanRequired: "വിത്തിന്റെ ഗ്രേഡും ദൃശ്യമായ ഗുണനിലവാരവും വിലയിരുത്താൻ വിത്ത് സ്കാൻ തിരഞ്ഞെടുക്കുക.",
    seedImageRequired: "ഗ്രേഡിംഗ് വിലയിരുത്തൽ ആരംഭിക്കാൻ വിത്തിന്റെ ചിത്രം അപ്‌ലോഡ് ചെയ്യുകയോ എടുക്കുകയോ ചെയ്യുക.",
    selectSeedScan: "വിത്ത് സ്കാൻ തിരഞ്ഞെടുക്കുക",
    seedGradeTitle: "ദൃശ്യ വിത്ത് ഗ്രേഡ്",
    seedQualityTitle: "ഗുണനിലവാര വിലയിരുത്തൽ",
    seedGradingNote: "ഇത് കാഴ്ചയെ അടിസ്ഥാനമാക്കിയുള്ള ഏകദേശ വിലയിരുത്തൽ മാത്രമാണ്. മുളയ്ക്കൽ, ജീവശക്തി, ഈർപ്പം, ജനിതക ശുദ്ധി, സർട്ടിഫൈഡ് ഗ്രേഡ് എന്നിവയ്ക്ക് പരിശോധന ആവശ്യമാണ്.",
    plantParts: "സസ്യഭാഗങ്ങൾ",
    plantPartsExamples: "ഇലകൾ, തണ്ടുകൾ, വേരുകൾ, പൂവുകൾ, പഴങ്ങൾ.",
    selectOption: "ഒരു ഓപ്ഷൻ തിരഞ്ഞെടുക്കുക",
    scans: "ആകെ സ്കാനുകൾ",
    healthy: "ആരോഗ്യമുള്ളവ",
    diseased: "രോഗബാധിതമായവ",
    accuracy: "കൃത്യത നിരക്ക്",
    scanTitle: "സ്കാൻ ചെയ്യാൻ തയ്യാറാണ്",
    scanSub: "ലൈവ് ക്യാമറ തുറക്കുക അല്ലെങ്കിൽ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക",
    openCamera: "ക്യാമറ തുറക്കുക",
    captureBtn: "ഫോട്ടോ എടുത്തു വിശകലനം ചെയ്യുക",
    chooseFile: "ഫയൽ തിരഞ്ഞെടുക്കുക",
    scanning: "വിശകലനം ചെയ്യുന്നു...",
    docHeader: "AI ഡാക്ടറുടെ രോഗനിർണ്ണയം",
    docPlaceholder: "AI ശബ്ദം കേൾക്കാൻ ചെടി സ്കാൻ ചെയ്യുക...",
    speciesLabel: "ചെടിയുടെ ഇനം",
    noTargetScanned: "സ്കാൻ ചെയ്തിട്ടില്ല",
    statusReady: "തയ്യാറാണ്",
    listenSummary: "ശബ്ദം കേൾക്കുക",
    downloadPdf: "PDF ഡൗൺലോഡ് ചെയ്യുക",
    treatmentTitle: "ചികിത്സയും പരിചരണവും",
    water: "നനയ്ക്കുന്ന സമയം",
    soil: "മണ്ണ്",
    organic: "ജൈവ പരിഹാരം",
    chemical: "രാസ തളിപ്പ്",
    chemicalName: "സജീവ ഘടകം",
    chemicalProductNote: "ഇത് ഉദാഹരണ ഉൽപ്പന്നത്തിന്റെ ചിത്രം മാത്രമാണ്; അംഗീകാരമോ ശുപാർശയോ അല്ല. പ്രാദേശികമായി രജിസ്റ്റർ ചെയ്തതും ഈ വിളയ്ക്കും പ്രശ്നത്തിനും ലേബൽ ചെയ്തതുമാണെങ്കിൽ മാത്രം ഉപയോഗിക്കുക.",
    prevention: "പ്രതിരോധ നടപടികൾ",
    noData: "വിവരങ്ങൾ ലഭ്യമല്ല",
    closeCam: "ക്യാമറ അടയ്ക്കുക"
  }
};

const CATEGORY_OPTIONS = {
  crops: [
    'Rice', 'Wheat', 'Cotton', 'Chilli', 'Tomato', 'Maize',
    'Barley', 'Sorghum', 'Pearl millet', 'Finger millet', 'Sugarcane',
    'Potato', 'Onion', 'Soybean', 'Groundnut', 'Chickpea', 'Lentil',
    'Mustard', 'Sunflower'
  ],
  trees: ['Mango', 'Neem', 'Coconut', 'Banana', 'Guava'],
  plants: ['Indoor', 'Garden', 'Medicinal', 'Ornamental'],
  seeds: [
    'Rice', 'Wheat', 'Cotton', 'Chilli', 'Tomato', 'Maize',
    'Soybean', 'Groundnut', 'Chickpea', 'Lentil', 'Sunflower', 'Vegetable', 'Flower'
  ],
  plantParts: ['all', 'leaf', 'stem', 'root', 'flower', 'fruit'],
  allInOne: [
    'all',
    'Rice', 'Wheat', 'Cotton', 'Chilli', 'Tomato', 'Maize',
    'Barley', 'Sorghum', 'Pearl millet', 'Finger millet', 'Sugarcane',
    'Potato', 'Onion', 'Soybean', 'Groundnut', 'Chickpea', 'Lentil',
    'Mustard', 'Sunflower',
    'Mango', 'Neem', 'Coconut', 'Banana', 'Guava',
    'Indoor', 'Garden', 'Medicinal', 'Ornamental',
    'seed',
    'leaf', 'stem', 'root', 'flower', 'fruit'
  ]
};

// Web Speech Synthesis Audio Player
const playVoiceSummary = (speechSummary, languageCode = 'en') => {
  if (!('speechSynthesis' in window)) return;

  window.speechSynthesis.cancel();
  if (!speechSummary || !languageCode) return;

  const utterance = new SpeechSynthesisUtterance(speechSummary);
  const langMap = {
    'en': 'en-US',
    'te': 'te-IN',
    'hi': 'hi-IN',
    'ta': 'ta-IN',
    'kn': 'kn-IN',
    'ml': 'ml-IN'
  };
  utterance.lang = langMap[languageCode] || 'en-US';
  utterance.rate = 0.85;
  window.speechSynthesis.speak(utterance);
};

const ChemicalIngredientIllustration = ({ ingredient }) => {
  const label = ingredient.trim().toUpperCase();
  const fontSize = label.length > 24 ? 15 : label.length > 16 ? 19 : 23;

  return (
    <svg
      viewBox="0 0 640 360"
      role="img"
      aria-label={`Illustrative plant-protection bottle labeled ${ingredient}; not a commercial product`}
      className="mt-3 h-40 w-full rounded-xl bg-slate-50"
    >
      <rect width="640" height="360" rx="28" fill="#f1f5f9" />
      <ellipse cx="320" cy="324" rx="112" ry="15" fill="#cbd5e1" />
      <path d="M266 71h108v46l42 35v138c0 16-13 29-29 29H253c-16 0-29-13-29-29V152l42-35z" fill="#fff" stroke="#64748b" strokeWidth="8" />
      <path d="M266 71h108v46H266z" fill="#1e3a8a" stroke="#1e3a8a" strokeWidth="8" />
      <rect x="260" y="170" width="120" height="118" rx="8" fill="#e0f2fe" />
      <path d="M260 170h120v30H260z" fill="#0f766e" />
      <text x="320" y="192" fill="#fff" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="700" textAnchor="middle">EXAMPLE</text>
      <text x="320" y="232" fill="#0f172a" fontFamily="Arial, sans-serif" fontSize={fontSize} fontWeight="700" textAnchor="middle">{label}</text>
      <text x="320" y="258" fill="#475569" fontFamily="Arial, sans-serif" fontSize="12" textAnchor="middle">ILLUSTRATIVE ACTIVE INGREDIENT</text>
      <text x="320" y="278" fill="#64748b" fontFamily="Arial, sans-serif" fontSize="11" textAnchor="middle">NOT A COMMERCIAL PRODUCT LABEL</text>
    </svg>
  );
};

export default function ExpoDashboard() {
  const [language, setLanguage] = useState('en');
  const [scanType, setScanType] = useState('all');
  const [seedAnalysisMode, setSeedAnalysisMode] = useState('general');
  const [selectedCategory, setSelectedCategory] = useState('allInOne');
  const [selectedOption, setSelectedOption] = useState('all');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [currentFile, setCurrentFile] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const [stats, setStats] = useState({ totalScans: 0, healthyCount: 0, diseasedCount: 0, accuracyRate: 96 });

  const t = UI_TEXT[language] || UI_TEXT.en;
  const chemicalName = scanResult?.treatmentCards?.chemicalName;
  const recommendedChemical = typeof chemicalName === 'string' ? chemicalName : '';
  const hasChemicalRecommendation = recommendedChemical.trim().length > 0;
  const hasPropiconazoleRecommendation = /propiconazole/i.test(recommendedChemical);
  const hasHexaconazoleRecommendation = /hexaconazole/i.test(recommendedChemical);
  const chemicalProductImage = hasPropiconazoleRecommendation
    ? '/assets/propiconazole-product.jpg'
    : hasHexaconazoleRecommendation
      ? '/assets/hexaconazole-example.svg'
      : '';
  const chemicalProductImageAlt = hasPropiconazoleRecommendation
    ? t.propiconazoleImageAlt
    : hasHexaconazoleRecommendation
      ? 'Illustrative hexaconazole fungicide bottle, not a commercial product'
      : '';

  useEffect(() => {
    let isMounted = true;
    fetchExpoStats()
      .then(res => {
        if (isMounted && res?.success) setStats(res.stats);
      })
      .catch(() => console.log('Stats fallback active'));

    return () => { isMounted = false; };
  }, []);

  const handleLanguageChange = async (e) => {
    const selectedLang = e.target.value;
    setLanguage(selectedLang);

    if (!selectedLang) {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      return;
    }

    if (currentFile) {
      await executeScan(currentFile, selectedLang, scanType);
    } else if (scanResult?.speechSummary) {
      playVoiceSummary(scanResult.speechSummary, selectedLang);
    }
  };

  const handleResetScan = useCallback(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsCameraOpen(false);
    setScanResult(null);
    setCurrentFile(null);
    setIsScanning(false);
    setSelectedCategory('allInOne');
    setSelectedOption('all');
    setScanType('all');
    setSeedAnalysisMode('general');
  }, []);

  const updatePlantSelection = (category, option) => {
    const nextScanType = (
      category === 'seeds'
      || (category === 'allInOne' && option === 'seed')
    )
      ? 'seed'
      : (
        category === 'plantParts'
        || (category === 'allInOne' && CATEGORY_OPTIONS.plantParts.includes(option))
      )
        ? option
        : 'all';
    setSelectedCategory(category);
    setSelectedOption(option);
    setScanType(nextScanType);
    if (currentFile) {
      executeScan(currentFile, language, nextScanType, category, option);
    }
  };

  const updateSeedAnalysisMode = (mode) => {
    setSeedAnalysisMode(mode);
    if (currentFile && scanType === 'seed') {
      executeScan(currentFile, language, scanType, selectedCategory, selectedOption, mode);
    }
  };

  const selectSeedScan = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSelectedCategory('seeds');
    setSelectedOption(CATEGORY_OPTIONS.seeds[0]);
    setScanType('seed');
    setSeedAnalysisMode('grading');
    setScanResult(null);
    setCurrentFile(null);
  };

  // Updated Base64 JSON Vercel Backend Execution with Image Compression
  const executeScan = async (
    file,
    targetLang,
    targetType,
    targetCategory = selectedCategory,
    targetSelection = selectedOption,
    targetSeedAnalysisMode = seedAnalysisMode
  ) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsScanning(true);

    try {
      // Helper function to compress and convert File/Blob to Base64
      const convertBase64 = (fileData) => {
        if (!(fileData instanceof Blob)) {
          return Promise.reject(new TypeError('Please select or capture a valid image file.'));
        }

        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(fileData);
          reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
              const canvas = document.createElement('canvas');
              const MAX_WIDTH = 800;
              const MAX_HEIGHT = 800;
              let width = img.width;
              let height = img.height;

              if (width > height) {
                if (width > MAX_WIDTH) {
                  height *= MAX_WIDTH / width;
                  width = MAX_WIDTH;
                }
              } else {
                if (height > MAX_HEIGHT) {
                  width *= MAX_HEIGHT / height;
                  height = MAX_HEIGHT;
                }
              }

              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0, width, height);

              // Compress to JPEG with 70% quality
              resolve(canvas.toDataURL('image/jpeg', 0.7));
            };
            img.onerror = (error) => reject(error);
          };
          reader.onerror = (error) => reject(error);
        });
      };

      const base64Image = await convertBase64(file);

      const res = await scanPlantImage({
        imageBase64: base64Image,
        mimeType: 'image/jpeg',
        language: targetLang || 'en',
        scanType: targetType || 'all',
        plantCategory: targetCategory,
        plantSelection: targetSelection,
        seedAnalysisMode: targetType === 'seed' ? targetSeedAnalysisMode : 'general'
      });

      if (res?.success) {
        setScanResult(res.data);
        if (res.updatedStats) setStats(res.updatedStats);
        if (res.data?.speechSummary && targetLang) {
          playVoiceSummary(res.data.speechSummary, targetLang);
        }
      } else {
        alert(`Scan failed: ${res?.error || "Please upload a clearer image."}`);
      }
    } catch (err) {
      console.error('Scan Error Payload:', err);
      alert(`Backend Error: ${err.message || 'Please try again.'}`);
    } finally {
      setIsScanning(false);
    }
  };

  const handleScan = async (file) => {
    if (isScanning) return;
    setCurrentFile(file);
    await executeScan(file, language, scanType);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/80 via-teal-50/30 to-slate-100 text-slate-800 flex flex-col font-sans">
      <div className="grid grid-cols-[72px_1fr_48px] sm:grid-cols-[112px_1fr_64px] items-center gap-3 bg-white/80 px-4 py-3 border-t-4 border-blue-800">
        <img
          src="/assets/school-logo-left.png"
          alt="First Among Equals logo"
          className="h-12 w-[72px] object-contain justify-self-start sm:h-14 sm:w-28"
        />
        <h2 className="justify-self-center rounded-lg bg-emerald-700 px-3 py-2 text-center text-xs sm:text-lg font-extrabold tracking-wide text-white">
          MONTESSORI INDUS RESIDENTIAL SCHOOL
        </h2>
        <img
          src="/assets/school-logo-right.jpg"
          alt="Montessori 50 years of excellence logo"
          className="w-12 h-12 sm:w-14 sm:h-14 object-contain justify-self-end"
        />
      </div>

      <section className="mx-3 sm:mx-6" aria-label="Plant coverage">
        <div className="w-full bg-[#7F8690]">
          <h3 className="mb-2 text-center text-xl font-extrabold text-white sm:text-2xl">
            Dr.AI Plant
          </h3>
          <img
            src="/assets/universal-plant-scan-banner.png"
            alt="Universal Plant Scan banner for crops, plants, and trees"
            className="mx-auto mb-2 w-full max-w-4xl"
          />
          {selectedCategory !== 'allInOne' && (
            <>
              <h4 className="mb-2 text-center text-xs font-bold uppercase tracking-wide text-slate-100">
                {t.selectCategory}
              </h4>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                {[
                  { key: 'crops', icon: '🌾', label: t.crops },
                  { key: 'trees', icon: '🌳', label: t.trees },
                  { key: 'plants', icon: '🌱', label: t.plants },
                  { key: 'seeds', icon: '🫘', label: t.seeds || 'Seeds' },
                  { key: 'plantParts', icon: '🍃', label: t.plantParts }
                ].map((category) => (
                  <button
                    key={category.key}
                    type="button"
                    onClick={() => updatePlantSelection(category.key, CATEGORY_OPTIONS[category.key][0])}
                    aria-pressed={selectedCategory === category.key}
                    disabled={isScanning}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      selectedCategory === category.key
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:border-emerald-400'
                    }`}
                  >
                    <span className="mr-1">{category.icon}</span>{category.label}
                  </button>
                ))}
              </div>
              <label className="mt-4 flex flex-col gap-1.5 text-left">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-100">
                  {t.selectOption}
                </span>
              <select
                value={selectedOption}
                onChange={(event) => updatePlantSelection(selectedCategory, event.target.value)}
                disabled={isScanning}
                className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100 disabled:opacity-60"
              >
                {CATEGORY_OPTIONS[selectedCategory].map((option) => (
                  <option key={option} value={option}>
                    {t[option] || option}
                  </option>
                ))}
              </select>
              </label>
              {scanType === 'seed' && (
                <fieldset className="mt-4 rounded-xl border border-emerald-100 bg-slate-900/10 p-3">
                  <legend className="px-1 text-xs font-bold uppercase tracking-wide text-slate-100">
                    {t.seedModeTitle}
                  </legend>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {[
                      { value: 'general', label: t.seedHealthMode },
                      { value: 'grading', label: t.seedGradingMode }
                    ].map((mode) => (
                      <button
                        key={mode.value}
                        type="button"
                        onClick={() => updateSeedAnalysisMode(mode.value)}
                        aria-pressed={seedAnalysisMode === mode.value}
                        disabled={isScanning}
                        className={`rounded-lg border px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                          seedAnalysisMode === mode.value
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-emerald-200 bg-white text-emerald-900 hover:border-emerald-400'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}
            </>
          )}
        </div>
      </section>

      {/* Stats Metric Bar */}
      <div className="bg-white/60 backdrop-blur-md border-b border-emerald-100 px-6 py-2">
        <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 text-center">
          <div className="flex items-center justify-center gap-2">
            <Activity className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-semibold text-slate-600">{t.scans}:</span>
            <span className="text-sm font-bold text-slate-900">{stats?.totalScans || 0}</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <CheckCircle className="w-4 h-4 text-teal-600" />
            <span className="text-xs font-semibold text-slate-600">{t.healthy}:</span>
            <span className="text-sm font-bold text-slate-900">{stats?.healthyCount || 0}</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span className="text-xs font-semibold text-slate-600">{t.diseased}:</span>
            <span className="text-sm font-bold text-slate-900">{stats?.diseasedCount || 0}</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Target className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-semibold text-slate-600">{t.accuracy}:</span>
            <span className="text-sm font-bold text-slate-900">{stats?.accuracyRate || 96}%</span>
          </div>
          <button
            type="button"
            onClick={handleResetScan}
            disabled={isScanning}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            {t.newScan}
          </button>
          <div className="flex min-w-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-2 py-1">
            <Globe className="h-4 w-4 shrink-0 text-emerald-600" />
            <select
              aria-label="Language"
              value={language}
              onChange={handleLanguageChange}
              className="min-w-0 max-w-full cursor-pointer rounded-lg border-none bg-transparent py-1 pr-1 text-xs font-bold text-slate-700 outline-none focus:ring-0"
            >
              <option value="">{t.none}</option>
              <option value="en">English (English)</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
              <option value="ml">മലയാളം (Malayalam)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6" id="pdf-report-area">

        {/* Scanner Controls */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-emerald-100 shadow-sm flex flex-col items-center justify-center text-center">

            {/* Embedded Live Scanner Component */}
            {isCameraOpen ? (
              <PlantScanner
                onCapture={(file) => {
                  setIsCameraOpen(false);
                  handleScan(file);
                }}
                onClose={() => setIsCameraOpen(false)}
              />
            ) : (
              <>
                <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mb-4 text-emerald-600">
                  <ScanLine className={`w-8 h-8 ${isScanning ? 'animate-pulse' : ''}`} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">
                  {t.scanTitle}{scanType !== 'all' && t[scanType] ? ` ${t[scanType]}` : ''}
                </h3>
                <p className="text-xs text-slate-500 mb-0 max-w-xs">{t.scanSub}</p>

                <input
                  id="plant-image-input"
                  type="file"
                  accept="image/*"
                  disabled={isScanning}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = '';
                    if (file) void handleScan(file);
                  }}
                  className="sr-only"
                />

                <div className="flex gap-3 w-full max-w-xs">
                  <button
                    onClick={() => setIsCameraOpen(true)}
                    disabled={isScanning}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    <Camera className="w-4 h-4" />
                    {t.openCamera}
                  </button>

                  <label
                    htmlFor="plant-image-input"
                    aria-disabled={isScanning}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors ${
                      isScanning ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-slate-900'
                    }`}
                  >
                    <Upload className="w-4 h-4" />
                    {isScanning ? t.scanning : t.chooseFile}
                  </label>
                </div>
              </>
            )}

          </div>

          <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-emerald-100 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-emerald-100 rounded-xl text-emerald-700">
                <Bot className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">{t.docHeader}</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100 min-h-[80px]">
              {scanResult?.speechSummary || t.docPlaceholder}
            </p>
          </div>
        </div>

        {/* Right Section - Diagnostic Output */}
        <div className="lg:col-span-7 flex flex-col gap-6">

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-emerald-100 shadow-sm flex flex-col items-center justify-center text-center">
              <div className="text-3xl font-black text-emerald-600">
                {scanResult ? `${scanResult.healthScore}%` : '0%'}
              </div>
              <div className="text-xs font-bold text-slate-700 mt-2">
                {scanResult ? scanResult.healthStatus : t.statusReady}
              </div>
            </div>

            <div className="md:col-span-2 bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-emerald-100 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">{t.speciesLabel}</span>
                <h2 className="text-2xl font-black text-slate-900 mt-1">
                  {scanResult?.plantName || t.noTargetScanned}
                </h2>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <button
                  onClick={() => scanResult ? window.print() : alert(t.noData)}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  {t.downloadPdf}
                </button>
                {scanResult?.speechSummary && language && (
                  <button
                    onClick={() => playVoiceSummary(scanResult.speechSummary, language)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-xs font-bold border border-emerald-200 transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    {t.listenSummary}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Diagnosis Result Render */}
          {scanResult && (
            <DiagnosisResult
              diagnosisData={{
                diseaseName: scanResult.diagnosisName || scanResult.healthStatus || scanResult.plantName,
                description: scanResult.description || scanResult.speechSummary
              }}
            />
          )}

          {scanResult && scanType === 'seed' && (
            <section className="grid grid-cols-1 gap-4" aria-label="Seed information">
              <article className="rounded-2xl border border-emerald-100 bg-white/90 p-5 shadow-sm">
                <h3 className="mb-2 text-sm font-bold text-emerald-800">{t.seedBenefitsTitle}</h3>
                <KeyPointText text={scanResult.seedBenefits || t.noData} className="text-sm leading-relaxed text-slate-600" />
              </article>
            </section>
          )}

          {/* Treatment Cards Grid */}
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-800">{t.treatmentTitle}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: t.water, image: '/assets/watering-schedule.jpg', val: scanResult?.careRequirements?.watering || scanResult?.treatmentCards?.watering },
                { label: t.soil, image: '/assets/soil.jpg', val: scanType === 'seed' ? scanResult?.suitableSoil || scanResult?.careRequirements?.soil : scanResult?.careRequirements?.soil || scanResult?.suitableSoil, note: scanType === 'seed' ? t.soilSuitabilityNote : '' },
                { label: t.organic, image: '/assets/organic-solution.jpg', val: scanResult?.treatmentCards?.organicSolution },
                { label: t.chemical, image: '/assets/chemical-spray.jpg', val: scanResult?.treatmentCards?.chemicalSpray, chemicalName, productImage: chemicalProductImage, productImageAlt: chemicalProductImageAlt, productIngredient: hasChemicalRecommendation && !chemicalProductImage ? recommendedChemical : '', note: hasChemicalRecommendation ? t.chemicalProductNote : '' },
                { label: t.prevention, image: '/assets/prevention.jpg', val: scanResult?.treatmentCards?.prevention },
                {
                  label: t.seedGradingMode,
                  grade: scanResult && scanType === 'seed' && seedAnalysisMode === 'grading' ? scanResult.seedGrade : '',
                  assessmentTitle: scanResult && scanType === 'seed' && seedAnalysisMode === 'grading' ? t.seedQualityTitle : '',
                  val: scanType !== 'seed'
                    ? t.seedScanRequired
                    : !scanResult
                      ? t.seedImageRequired
                      : seedAnalysisMode === 'grading'
                      ? scanResult?.seedQualityAssessment || t.noData
                      : t.seedGradingPrompt,
                  note: scanResult && scanType === 'seed' && seedAnalysisMode === 'grading' ? t.seedGradingNote : '',
                  action: scanType !== 'seed' ? 'select' : scanResult && seedAnalysisMode !== 'grading' ? 'grade' : ''
                }
              ].map((c, i) => (
                <div key={i} className="min-h-80 bg-white/90 backdrop-blur-sm p-4 rounded-2xl border border-emerald-100 shadow-sm flex flex-col justify-between">
                  {c.image && (
                    <img src={c.image} alt="" loading="lazy" className="mb-3 h-40 w-full rounded-xl bg-slate-50 object-contain" />
                  )}
                  <h4 className="mb-2 text-xs font-bold text-slate-700">{c.label}</h4>
                  {c.chemicalName && (
                    <p className="mb-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900">
                      <span className="mr-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700">{t.chemicalName}:</span>
                      {c.chemicalName}
                    </p>
                  )}
                  {c.grade && (
                    <p className="mb-2 text-sm font-bold text-amber-800">
                      {t.seedGradeTitle}: {c.grade}
                    </p>
                  )}
                  {c.assessmentTitle && (
                    <h5 className="mb-1 text-xs font-bold text-slate-700">{c.assessmentTitle}</h5>
                  )}
                  <KeyPointText text={c.val || t.noData} className="text-xs text-slate-500 leading-relaxed" />
                  {c.action && (
                    <button
                      type="button"
                      onClick={c.action === 'select' ? selectSeedScan : () => updateSeedAnalysisMode('grading')}
                      disabled={isScanning}
                      className="mt-3 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {c.action === 'select' ? t.selectSeedScan : t.runSeedGrading}
                    </button>
                  )}
                  {c.productImage && (
                    <img
                      src={c.productImage}
                      alt={c.productImageAlt || ''}
                      loading="lazy"
                      className="mt-3 h-40 w-full rounded-xl bg-white object-contain"
                    />
                  )}
                  {c.productIngredient && (
                    <ChemicalIngredientIllustration ingredient={c.productIngredient} />
                  )}
                  {c.note && (
                    <KeyPointText text={c.note} className="mt-3 border-t border-amber-100 pt-2 text-xs leading-relaxed text-slate-500" />
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
