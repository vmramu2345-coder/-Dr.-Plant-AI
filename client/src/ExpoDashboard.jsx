import React, { useState, useEffect, useCallback } from 'react';
import { 
  Bot, Globe, RotateCcw, Volume2, Upload, ScanLine, Activity, 
  CheckCircle, AlertTriangle, Target, Droplet, Leaf, ShieldAlert, 
  Sparkles, Download, Camera
} from 'lucide-react';
import { fetchExpoStats, scanPlantImage } from './services/api';
import PlantScanner from './components/PlantScanner';
import DiagnosisResult from './components/DiagnosisResult';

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
    organic: "Organic Solution",
    chemical: "Chemical Spray",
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
    organic: "సేంద్రీయ పరిష్కారం",
    chemical: "రసాయన పిచికారీ",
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
    organic: "जैविक समाधान",
    chemical: "रासायनिक छिड़काव",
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
    organic: "இயற்கை தீர்வு",
    chemical: "ரசாயன தெளிப்பு",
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
    organic: "ಸಾವಯವ ಪರಿಹಾರ",
    chemical: "ರಾಸಾಯನಿಕ ಸಿಂಪಡಣೆ",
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
    organic: "ജൈവ പരിഹാരം",
    chemical: "രാസ തളിപ്പ്",
    prevention: "പ്രതിരോധ നടപടികൾ",
    noData: "വിവരങ്ങൾ ലഭ്യമല്ല",
    closeCam: "ക്യാമറ അടയ്ക്കുക"
  }
};

const SPRAY_TEXT = {
  en: {
    title: "Safe Spray & Mixing Calculator",
    pesticide: "Pesticide",
    sprayerSize: "Sprayer size",
    productDose: "Product-label dose per 1 L",
    doseUnit: "Dose unit",
    ml: "mL",
    g: "g",
    size500: "500 mL bottle",
    size1000: "1 Liter",
    size5000: "5 Liters",
    organicNote: "Neem oil example only: 5 mL/L. Check your product label; rates vary by formulation.",
    chemicalNote: "Enter the rate from the chemical product label. There is no universal chemical dose.",
    mixAmount: "Add",
    product: "of product",
    waterToFill: "Then add water to fill the sprayer.",
    bestTime: "Best time to spray: early morning or evening to help avoid leaf burn."
  },
  te: {
    title: "సురక్షిత స్ప్రే మరియు మిశ్రమ గణన",
    pesticide: "పురుగుమందు",
    sprayerSize: "స్ప్రేయర్ పరిమాణం",
    productDose: "1 లీటరుకు ఉత్పత్తి లేబుల్ మోతాదు",
    doseUnit: "మోతాదు యూనిట్",
    ml: "మి.లీ.",
    g: "గ్రా.",
    size500: "500 మి.లీ. బాటిల్",
    size1000: "1 లీటరు",
    size5000: "5 లీటర్లు",
    organicNote: "వేప నూనె ఉదాహరణ మాత్రమే: 1 లీటరుకు 5 మి.లీ. ఉత్పత్తి లేబుల్‌ను తనిఖీ చేయండి; మోతాదు మారవచ్చు.",
    chemicalNote: "రసాయన ఉత్పత్తి లేబుల్‌లోని మోతాదును నమోదు చేయండి. ఒకే సాధారణ మోతాదు ఉండదు.",
    mixAmount: "కలపండి",
    product: "ఉత్పత్తి",
    waterToFill: "తర్వాత స్ప్రేయర్ నిండే వరకు నీరు కలపండి.",
    bestTime: "స్ప్రే చేయడానికి ఉత్తమ సమయం: ఆకులు కాలకుండా ఉండేందుకు ఉదయం లేదా సాయంత్రం."
  },
  hi: {
    title: "सुरक्षित स्प्रे और मिश्रण कैलकुलेटर",
    pesticide: "कीटनाशक",
    sprayerSize: "स्प्रेयर का आकार",
    productDose: "1 लीटर के लिए उत्पाद-लेबल की मात्रा",
    doseUnit: "मात्रा की इकाई",
    ml: "मि.ली.",
    g: "ग्राम",
    size500: "500 मि.ली. बोतल",
    size1000: "1 लीटर",
    size5000: "5 लीटर",
    organicNote: "केवल नीम तेल का उदाहरण: 5 मि.ली./लीटर। उत्पाद का लेबल देखें; मात्रा उत्पाद के अनुसार बदलती है।",
    chemicalNote: "रासायनिक उत्पाद के लेबल की मात्रा दर्ज करें। रसायनों की कोई एक सामान्य मात्रा नहीं होती।",
    mixAmount: "मिलाएं",
    product: "उत्पाद",
    waterToFill: "फिर स्प्रेयर भरने तक पानी डालें।",
    bestTime: "छिड़काव का अच्छा समय: पत्तियां झुलसने से बचाने के लिए सुबह जल्दी या शाम।"
  },
  ta: {
    title: "பாதுகாப்பான தெளிப்பு மற்றும் கலவை கணிப்பான்",
    pesticide: "பூச்சிக்கொல்லி",
    sprayerSize: "தெளிப்பான் அளவு",
    productDose: "1 லிட்டருக்கான தயாரிப்பு லேபிள் அளவு",
    doseUnit: "அளவு அலகு",
    ml: "மி.லி.",
    g: "கிராம்",
    size500: "500 மி.லி. பாட்டில்",
    size1000: "1 லிட்டர்",
    size5000: "5 லிட்டர்",
    organicNote: "வேப்ப எண்ணெய் உதாரணம் மட்டும்: 1 லிட்டருக்கு 5 மி.லி. தயாரிப்பு லேபிளைச் சரிபார்க்கவும்; அளவு மாறலாம்.",
    chemicalNote: "ரசாயன தயாரிப்பு லேபிளில் உள்ள அளவை உள்ளிடவும். பொதுவான ஒரே அளவு கிடையாது.",
    mixAmount: "சேர்க்கவும்",
    product: "தயாரிப்பு",
    waterToFill: "பின்னர் தெளிப்பான் நிரம்பும் வரை தண்ணீர் சேர்க்கவும்.",
    bestTime: "தெளிக்கச் சிறந்த நேரம்: இலை கருகுவதைத் தவிர்க்க அதிகாலை அல்லது மாலை."
  },
  kn: {
    title: "ಸುರಕ್ಷಿತ ಸಿಂಪಡಣೆ ಮತ್ತು ಮಿಶ್ರಣ ಗಣಕ",
    pesticide: "ಕೀಟನಾಶಕ",
    sprayerSize: "ಸಿಂಪಡಣೆಯ ಗಾತ್ರ",
    productDose: "1 ಲೀಟರ್‌ಗೆ ಉತ್ಪನ್ನದ ಲೇಬಲ್ ಪ್ರಮಾಣ",
    doseUnit: "ಪ್ರಮಾಣದ ಏಕಮಾನ",
    ml: "ಮಿಲಿ",
    g: "ಗ್ರಾಂ",
    size500: "500 ಮಿಲಿ ಬಾಟಲಿ",
    size1000: "1 ಲೀಟರ್",
    size5000: "5 ಲೀಟರ್",
    organicNote: "ಬೇವಿನ ಎಣ್ಣೆಯ ಉದಾಹರಣೆ ಮಾತ್ರ: 1 ಲೀಟರ್‌ಗೆ 5 ಮಿಲಿ. ಉತ್ಪನ್ನದ ಲೇಬಲ್ ಪರಿಶೀಲಿಸಿ; ಪ್ರಮಾಣ ಬದಲಾಗಬಹುದು.",
    chemicalNote: "ರಾಸಾಯನಿಕ ಉತ್ಪನ್ನದ ಲೇಬಲ್‌ನ ಪ್ರಮಾಣ ನಮೂದಿಸಿ. ಎಲ್ಲಕ್ಕೂ ಒಂದೇ ಸಾಮಾನ್ಯ ಪ್ರಮಾಣವಿಲ್ಲ.",
    mixAmount: "ಸೇರಿಸಿ",
    product: "ಉತ್ಪನ್ನ",
    waterToFill: "ನಂತರ ಸಿಂಪಡಣೆ ತುಂಬುವವರೆಗೆ ನೀರು ಸೇರಿಸಿ.",
    bestTime: "ಸಿಂಪಡಣೆಗೆ ಉತ್ತಮ ಸಮಯ: ಎಲೆ ಸುಡುವುದನ್ನು ತಪ್ಪಿಸಲು ಬೆಳಿಗ್ಗೆ ಅಥವಾ ಸಂಜೆ."
  },
  ml: {
    title: "സുരക്ഷിത സ്പ്രേയും മിശ്രണ കാൽക്കുലേറ്ററും",
    pesticide: "കീടനാശിനി",
    sprayerSize: "സ്പ്രേയർ വലുപ്പം",
    productDose: "1 ലിറ്ററിനുള്ള ഉൽപ്പന്ന ലേബൽ അളവ്",
    doseUnit: "അളവിന്റെ യൂണിറ്റ്",
    ml: "മില്ലി",
    g: "ഗ്രാം",
    size500: "500 മില്ലി കുപ്പി",
    size1000: "1 ലിറ്റർ",
    size5000: "5 ലിറ്റർ",
    organicNote: "വേപ്പെണ്ണയുടെ ഉദാഹരണം മാത്രം: 1 ലിറ്ററിന് 5 മില്ലി. ഉൽപ്പന്ന ലേബൽ പരിശോധിക്കുക; അളവ് വ്യത്യാസപ്പെടാം.",
    chemicalNote: "രാസ ഉൽപ്പന്ന ലേബലിലെ അളവ് നൽകുക. എല്ലാത്തിനും ഒരേ പൊതുവായ അളവില്ല.",
    mixAmount: "ചേർക്കുക",
    product: "ഉൽപ്പന്നം",
    waterToFill: "ശേഷം സ്പ്രേയർ നിറയുന്നതുവരെ വെള്ളം ചേർക്കുക.",
    bestTime: "സ്പ്രേ ചെയ്യാൻ നല്ല സമയം: ഇല പൊള്ളുന്നത് ഒഴിവാക്കാൻ അതിരാവിലെയോ വൈകുന്നേരമോ."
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
  plantParts: ['all', 'leaf', 'stem', 'root', 'flower', 'fruit'],
  allInOne: [
    'all',
    'Rice', 'Wheat', 'Cotton', 'Chilli', 'Tomato', 'Maize',
    'Barley', 'Sorghum', 'Pearl millet', 'Finger millet', 'Sugarcane',
    'Potato', 'Onion', 'Soybean', 'Groundnut', 'Chickpea', 'Lentil',
    'Mustard', 'Sunflower',
    'Mango', 'Neem', 'Coconut', 'Banana', 'Guava',
    'Indoor', 'Garden', 'Medicinal', 'Ornamental',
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

export default function ExpoDashboard() {
  const [language, setLanguage] = useState('en');
  const [scanType, setScanType] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('allInOne');
  const [selectedOption, setSelectedOption] = useState('all');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [currentFile, setCurrentFile] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [sprayType, setSprayType] = useState('organic');
  const [sprayerSizeMl, setSprayerSizeMl] = useState(1000);
  const [doseRates, setDoseRates] = useState({ organic: '5', chemical: '' });
  const [doseUnit, setDoseUnit] = useState('ml');

  const [stats, setStats] = useState({ totalScans: 0, healthyCount: 0, diseasedCount: 0, accuracyRate: 96 });

  const t = UI_TEXT[language] || UI_TEXT.en;
  const sprayText = SPRAY_TEXT[language] || SPRAY_TEXT.en;
  const availableSprays = [
    { type: 'organic', label: t.organic, recommendation: scanResult?.treatmentCards?.organicSolution },
    { type: 'chemical', label: sprayText.pesticide, recommendation: scanResult?.treatmentCards?.chemicalSpray }
  ].filter((spray) => typeof spray.recommendation === 'string' && spray.recommendation.trim());
  const activeSprayType = availableSprays.some((spray) => spray.type === sprayType)
    ? sprayType
    : availableSprays[0]?.type;
  const selectedDoseRate = activeSprayType ? doseRates[activeSprayType] : '';
  const calculatedDose = selectedDoseRate
    && Number.isFinite(Number(selectedDoseRate))
    && Number(selectedDoseRate) > 0
    && Number(selectedDoseRate) <= 1000
    ? Number((Number(selectedDoseRate) * sprayerSizeMl / 1000).toFixed(2))
    : null;
  const sprayerSizeLabel = {
    500: sprayText.size500,
    1000: sprayText.size1000,
    5000: sprayText.size5000
  }[sprayerSizeMl];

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
  }, []);

  const updatePlantSelection = (category, option) => {
    const nextScanType = category === 'plantParts'
      || (category === 'allInOne' && CATEGORY_OPTIONS.plantParts.includes(option))
      ? option
      : 'all';
    setSelectedCategory(category);
    setSelectedOption(option);
    setScanType(nextScanType);
    if (currentFile) {
      executeScan(currentFile, language, nextScanType, category, option);
    }
  };

  // Updated Base64 JSON Vercel Backend Execution with Image Compression
  const executeScan = async (
    file,
    targetLang,
    targetType,
    targetCategory = selectedCategory,
    targetSelection = selectedOption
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
        plantSelection: targetSelection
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
          <div className="flex gap-2 overflow-x-auto px-1 pb-2 lg:grid lg:grid-cols-3 lg:overflow-visible sm:px-2">
            <img
              src="/assets/crops-educational-poster.png"
              alt="Colorful educational poster showing common crops"
              className="w-[80vw] max-w-[520px] shrink-0 lg:w-full lg:max-w-none"
            />
            <img
              src="/assets/plants-educational-banner.png"
              alt="Colorful educational banner showing flowering plants"
              className="w-[80vw] max-w-[520px] shrink-0 lg:w-full lg:max-w-none"
            />
            <img
              src="/assets/trees-educational-banner.png"
              alt="Colorful educational banner showing trees"
              className="w-[80vw] max-w-[520px] shrink-0 lg:w-full lg:max-w-none"
            />
          </div>
          <img
            src="/assets/universal-plant-scan-caption.jpg"
            alt="Universal Plant Scan: Upload or capture any plant image to identify it and get a diagnosis"
            className="mx-auto mt-2 w-full max-w-[280px]"
          />
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => updatePlantSelection('allInOne', 'all')}
              aria-pressed={selectedCategory === 'allInOne'}
              disabled={isScanning}
              className={`rounded-xl border px-4 py-1.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                selectedCategory === 'allInOne'
                  ? 'border-emerald-700 bg-emerald-700 text-white shadow-md'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:border-emerald-500 hover:bg-emerald-100'
              }`}
            >
              {t.allInOne || 'All-in-One'}
            </button>
          </div>
          {selectedCategory !== 'allInOne' && (
            <>
              <h4 className="mb-2 text-center text-xs font-bold uppercase tracking-wide text-slate-100">
                {t.selectCategory}
              </h4>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { key: 'crops', icon: '🌾', label: t.crops },
                  { key: 'trees', icon: '🌳', label: t.trees },
                  { key: 'plants', icon: '🌱', label: t.plants },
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
            </>
          )}
        </div>
      </section>

      {/* Stats Metric Bar */}
      <div className="bg-white/60 backdrop-blur-md border-b border-emerald-100 px-6 py-2">
        <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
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
                <p className="text-xs text-slate-500 mb-6 max-w-xs">{t.scanSub}</p>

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
                diseaseName: scanResult.diseaseName || scanResult.plantName,
                description: scanResult.description || scanResult.speechSummary
              }} 
            />
          )}

          {/* Treatment Cards Grid */}
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-800">{t.treatmentTitle}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: t.water, icon: Droplet, val: scanResult?.careRequirements?.watering || scanResult?.treatmentCards?.watering, color: "text-blue-500 bg-blue-50" },
                { label: t.organic, icon: Leaf, val: scanResult?.treatmentCards?.organicSolution, color: "text-emerald-500 bg-emerald-50" },
                { label: t.chemical, icon: ShieldAlert, val: scanResult?.treatmentCards?.chemicalSpray, color: "text-amber-500 bg-amber-50" },
                { label: t.prevention, icon: Sparkles, val: scanResult?.treatmentCards?.prevention, color: "text-purple-500 bg-purple-50" }
              ].map((c, i) => (
                <div key={i} className="bg-white/90 backdrop-blur-sm p-4 rounded-2xl border border-emerald-100 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className={`p-2 rounded-xl ${c.color}`}>
                      <c.icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-700">{c.label}</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {c.val || t.noData}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {availableSprays.length > 0 && (
            <section className="rounded-2xl border border-emerald-100 bg-white/90 p-5 shadow-sm">
              <h3 className="mb-3 text-sm font-bold text-slate-900">{sprayText.title}</h3>
              <div className="mb-4 flex flex-wrap gap-2">
                {availableSprays.map((spray) => (
                  <button
                    key={spray.type}
                    type="button"
                    onClick={() => setSprayType(spray.type)}
                    aria-pressed={activeSprayType === spray.type}
                    className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                      activeSprayType === spray.type
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {spray.label}
                  </button>
                ))}
              </div>

              <p className="mb-4 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                {availableSprays.find((spray) => spray.type === activeSprayType)?.recommendation}
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="flex flex-col gap-1 text-left">
                  <span className="text-xs font-semibold text-slate-600">{sprayText.sprayerSize}</span>
                  <select
                    value={sprayerSizeMl}
                    onChange={(event) => setSprayerSizeMl(Number(event.target.value))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value={500}>{sprayText.size500}</option>
                    <option value={1000}>{sprayText.size1000}</option>
                    <option value={5000}>{sprayText.size5000}</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-left">
                  <span className="text-xs font-semibold text-slate-600">{sprayText.doseUnit}</span>
                  <input
                    type="number"
                    min="0.01"
                    max="1000"
                    step="0.01"
                    value={selectedDoseRate}
                    onChange={(event) => setDoseRates((current) => ({
                      ...current,
                      [activeSprayType]: event.target.value
                    }))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  />
                </label>

                <label className="flex flex-col gap-1 text-left">
                  <span className="text-xs font-semibold text-slate-600">{sprayText.productDose}</span>
                  <select
                    value={doseUnit}
                    onChange={(event) => setDoseUnit(event.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="ml">{sprayText.ml}</option>
                    <option value="g">{sprayText.g}</option>
                  </select>
                </label>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-amber-800">
                {activeSprayType === 'organic' ? sprayText.organicNote : sprayText.chemicalNote}
              </p>

              {calculatedDose !== null && (
                <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-950">
                  <p className="font-bold">
                    {sprayText.mixAmount} {calculatedDose} {doseUnit === 'ml' ? sprayText.ml : sprayText.g} {sprayText.product}
                    {' '}({sprayerSizeLabel})
                  </p>
                  <p className="mt-1 text-xs">{sprayText.waterToFill}</p>
                </div>
              )}

              <p className="mt-3 text-xs font-semibold text-emerald-800">{sprayText.bestTime}</p>
            </section>
          )}

        </div>

      </main>
    </div>
  );
}