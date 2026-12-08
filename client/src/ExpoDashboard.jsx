import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Bot, Globe, RotateCcw, Volume2, Upload, ScanLine, Activity, 
  CheckCircle, AlertTriangle, Target, Droplet, Leaf, ShieldAlert, 
  Sparkles, Download, Camera
} from 'lucide-react';
import { fetchExpoStats } from './services/api';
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
    coverageTitle: "Supported Plant Coverage",
    crops: "Crops",
    cropsExamples: "Rice, wheat, cotton, chilli, tomato, maize, etc.",
    trees: "Trees",
    treesExamples: "Mango, neem, coconut, banana, guava, etc.",
    plants: "Plants",
    plantsExamples: "Indoor, garden, medicinal and ornamental plants.",
    plantParts: "Plant parts",
    plantPartsExamples: "Leaves, stems, roots, flowers and fruits.",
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
    coverageTitle: "సహాయక మొక్కల కవరేజ్",
    crops: "పంటలు",
    cropsExamples: "వరి, గోధుమ, పత్తి, మిరప, టమాటా, మొక్కజొన్న మొదలైనవి.",
    trees: "చెట్లు",
    treesExamples: "మామిడి, వేప, కొబ్బరి, అరటి, జామ మొదలైనవి.",
    plants: "మొక్కలు",
    plantsExamples: "ఇండోర్, గార్డెన్, ఔషధ మరియు అలంకరణ మొక్కలు.",
    plantParts: "మొక్క భాగాలు",
    plantPartsExamples: "ఆకులు, కాండాలు, వేర్లు, పువ్వులు మరియు పండ్లు.",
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
    coverageTitle: "समर्थित पौधों का कवरेज",
    crops: "फसलें",
    cropsExamples: "धान, गेहूं, कपास, मिर्च, टमाटर, मक्का आदि.",
    trees: "पेड़",
    treesExamples: "आम, नीम, नारियल, केला, अमरूद आदि.",
    plants: "पौधे",
    plantsExamples: "घर के अंदर, बगीचे, औषधीय और सजावटी पौधे.",
    plantParts: "पौधे के भाग",
    plantPartsExamples: "पत्तियां, तना, जड़ें, फूल और फल.",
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
    coverageTitle: "ஆதரிக்கப்படும் தாவரங்கள்",
    crops: "பயிர்கள்",
    cropsExamples: "நெல், கோதுமை, பருத்தி, மிளகாய், தக்காளி, சோளம் போன்றவை.",
    trees: "மரங்கள்",
    treesExamples: "மாமரம், வேம்பு, தென்னை, வாழை, கொய்யா போன்றவை.",
    plants: "தாவரங்கள்",
    plantsExamples: "உள்தோட்டம், தோட்டம், மருத்துவ மற்றும் அலங்காரத் தாவரங்கள்.",
    plantParts: "தாவரப் பகுதிகள்",
    plantPartsExamples: "இலைகள், தண்டுகள், வேர்கள், பூக்கள் மற்றும் பழங்கள்.",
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
    coverageTitle: "ಬೆಂಬಲಿತ ಸಸ್ಯ ವ್ಯಾಪ್ತಿ",
    crops: "ಬೆಳೆಗಳು",
    cropsExamples: "ಅಕ್ಕಿ, ಗೋಧಿ, ಹತ್ತಿ, ಮೆಣಸಿನಕಾಯಿ, ಟೊಮೇಟೊ, ಜೋಳ ಇತ್ಯಾದಿ.",
    trees: "ಗಿಡಗಳು",
    treesExamples: "ಮಾವು, ಬೇವು, ತೆಂಗು, ಬಾಳೆಹಣ್ಣು, ಪೇರಲ ಇತ್ಯಾದಿ.",
    plants: "ಸಸ್ಯಗಳು",
    plantsExamples: "ಒಳಾಂಗಣ, ತೋಟ, ಔಷಧೀಯ ಮತ್ತು ಅಲಂಕಾರಿಕ ಸಸ್ಯಗಳು.",
    plantParts: "ಸಸ್ಯ ಭಾಗಗಳು",
    plantPartsExamples: "ಎಲೆಗಳು, ಕಾಂಡಗಳು, ಬೇರುಗಳು, ಹೂಗಳು ಮತ್ತು ಹಣ್ಣುಗಳು.",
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
    coverageTitle: "പിന്തുണയ്ക്കുന്ന സസ്യങ്ങൾ",
    crops: "വിളകൾ",
    cropsExamples: "നേൽ, ഗോതമ്പ്, പരുത്തി, മുളക്, തക്കാളി, ചോളം.",
    trees: "വൃക്ഷങ്ങൾ",
    treesExamples: "മാവ്, വേപ്പം, തേങ്ങ, വാഴ, പേര മരം.",
    plants: "സസ്യങ്ങൾ",
    plantsExamples: "ഉപരിതല, തോട്ടം, ഔഷധ, അലങ്കാര സസ്യങ്ങൾ.",
    plantParts: "സസ്യഭാഗങ്ങൾ",
    plantPartsExamples: "ഇലകൾ, തണ്ടുകൾ, വേരുകൾ, പൂവുകൾ, പഴങ്ങൾ.",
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

const TRIAGE_TEXT = {
  en: {
    title: "3-Tap Smart Triage (Optional)",
    notSelected: "Not selected",
    soilFeel: "Soil feel",
    leafAge: "Leaf age",
    sunlight: "Sunlight",
    dry: "Dry",
    moist: "Moist",
    wet: "Wet",
    young: "Young",
    mature: "Mature",
    old: "Old",
    fullSun: "Full sun",
    partialShade: "Partial shade",
    shade: "Shade",
    reanalyze: "Re-analyze with selected details"
  },
  te: {
    title: "3-ట్యాప్ స్మార్ట్ ట్రయాజ్ (ఐచ్ఛికం)",
    notSelected: "ఎంచుకోలేదు",
    soilFeel: "నేల తేమ",
    leafAge: "ఆకు వయస్సు",
    sunlight: "సూర్యకాంతి",
    dry: "పొడి",
    moist: "తేమగా",
    wet: "తడిగా",
    young: "చిన్న",
    mature: "పరిపక్వ",
    old: "పాత",
    fullSun: "పూర్తి ఎండ",
    partialShade: "పాక్షిక నీడ",
    shade: "నీడ",
    reanalyze: "ఎంచుకున్న వివరాలతో మళ్లీ విశ్లేషించండి"
  },
  hi: {
    title: "3-टैप स्मार्ट ट्रायेज (वैकल्पिक)",
    notSelected: "चयन नहीं किया",
    soilFeel: "मिट्टी की नमी",
    leafAge: "पत्ती की आयु",
    sunlight: "धूप",
    dry: "सूखी",
    moist: "नम",
    wet: "गीली",
    young: "नई",
    mature: "परिपक्व",
    old: "पुरानी",
    fullSun: "पूरी धूप",
    partialShade: "आंशिक छाया",
    shade: "छाया",
    reanalyze: "चुने गए विवरणों के साथ फिर से विश्लेषण करें"
  },
  ta: {
    title: "3-தொடு ஸ்மார்ட் ட்ரையாஜ் (விருப்பம்)",
    notSelected: "தேர்வு செய்யப்படவில்லை",
    soilFeel: "மண்ணின் ஈரப்பதம்",
    leafAge: "இலையின் வயது",
    sunlight: "சூரிய ஒளி",
    dry: "உலர்ந்த",
    moist: "ஈரமான",
    wet: "நனைந்த",
    young: "இளம்",
    mature: "முதிர்ந்த",
    old: "பழைய",
    fullSun: "நேரடி சூரிய ஒளி",
    partialShade: "பகுதி நிழல்",
    shade: "நிழல்",
    reanalyze: "தேர்ந்தெடுத்த விவரங்களுடன் மீண்டும் பகுப்பாய்வு செய்"
  },
  kn: {
    title: "3-ಟ್ಯಾಪ್ ಸ್ಮಾರ್ಟ್ ಟ್ರಯಾಜ್ (ಐಚ್ಛಿಕ)",
    notSelected: "ಆಯ್ಕೆ ಮಾಡಿಲ್ಲ",
    soilFeel: "ಮಣ್ಣಿನ ತೇವಾಂಶ",
    leafAge: "ಎಲೆಯ ವಯಸ್ಸು",
    sunlight: "ಸೂರ್ಯನ ಬೆಳಕು",
    dry: "ಒಣ",
    moist: "ತೇವ",
    wet: "ಒದ್ದೆ",
    young: "ಎಳೆಯ",
    mature: "ಪಕ್ವ",
    old: "ಹಳೆಯ",
    fullSun: "ಪೂರ್ಣ ಬಿಸಿಲು",
    partialShade: "ಭಾಗಶಃ ನೆರಳು",
    shade: "ನೆರಳು",
    reanalyze: "ಆಯ್ಕೆ ಮಾಡಿದ ವಿವರಗಳೊಂದಿಗೆ ಮರು ವಿಶ್ಲೇಷಿಸಿ"
  },
  ml: {
    title: "3-ടാപ്പ് സ്മാർട്ട് ട്രയാജ് (ഐച്ഛികം)",
    notSelected: "തിരഞ്ഞെടുത്തിട്ടില്ല",
    soilFeel: "മണ്ണിന്റെ ഈർപ്പം",
    leafAge: "ഇലയുടെ പ്രായം",
    sunlight: "സൂര്യപ്രകാശം",
    dry: "ഉണങ്ങിയത്",
    moist: "ഈർപ്പമുള്ളത്",
    wet: "നനഞ്ഞത്",
    young: "ഇളം",
    mature: "മുതിർന്ന",
    old: "പഴയ",
    fullSun: "നേരിട്ടുള്ള സൂര്യപ്രകാശം",
    partialShade: "ഭാഗിക തണൽ",
    shade: "തണൽ",
    reanalyze: "തിരഞ്ഞെടുത്ത വിവരങ്ങൾ ഉപയോഗിച്ച് വീണ്ടും വിശകലനം ചെയ്യുക"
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
  const [scanType, setScanType] = useState('leaf');
  const [selectedCategory, setSelectedCategory] = useState('crops');
  const [selectedOption, setSelectedOption] = useState('Rice');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [currentFile, setCurrentFile] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [triage, setTriage] = useState({ soilFeel: '', leafAge: '', sunlight: '' });
  const [sprayType, setSprayType] = useState('organic');
  const [sprayerSizeMl, setSprayerSizeMl] = useState(1000);
  const [doseRates, setDoseRates] = useState({ organic: '5', chemical: '' });
  const [doseUnit, setDoseUnit] = useState('ml');

  const [stats, setStats] = useState({ totalScans: 0, healthyCount: 0, diseasedCount: 0, accuracyRate: 96 });

  const t = UI_TEXT[language] || UI_TEXT.en;
  const triageText = TRIAGE_TEXT[language] || TRIAGE_TEXT.en;
  const sprayText = SPRAY_TEXT[language] || SPRAY_TEXT.en;
  const fileInputRef = useRef(null);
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

  const handleScanTypeChange = async (type) => {
    setScanType(type);
    if (currentFile) {
      await executeScan(currentFile, language, type);
    }
  };

  const handleResetScan = useCallback(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsCameraOpen(false);
    setScanResult(null);
    setCurrentFile(null);
    setIsScanning(false);
    setSelectedCategory('crops');
    setSelectedOption('Rice');
  }, []);

  // Updated Base64 JSON Vercel Backend Execution with Image Compression
  const executeScan = async (file, targetLang, targetType, targetTriage = triage) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsScanning(true);

    try {
      // Helper function to compress and convert File/Blob to Base64
      const convertBase64 = (fileData) => {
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

      const API_URL = "https://dr-plant-ai-git-main-mirs2.vercel.app";
      const response = await fetch(`${API_URL}/api/scan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          imageBase64: base64Image,
          mimeType: 'image/jpeg',
          language: targetLang || 'en',
          scanType: targetType || 'leaf',
          triage: targetTriage
        })
      });

      const res = await response.json();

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
          className="h-12 w-[72px] object-contain justify-self-start sm:h-16 sm:w-28"
        />
        <h2 className="justify-self-center rounded-lg bg-emerald-700 px-3 py-2 text-center text-xs sm:text-lg font-extrabold tracking-wide text-white">
          MONTESSORI INDUS RESIDENTIAL SCHOOL
        </h2>
        <img
          src="/assets/school-logo-right.png"
          alt="Montessori 50 years of excellence logo"
          className="w-12 h-12 sm:w-16 sm:h-16 object-contain justify-self-end"
        />
      </div>

      <section className="mx-3 mt-3 rounded-2xl bg-emerald-950 px-4 py-5 text-white shadow-md sm:mx-6 sm:px-6">
        <div className="text-center">
          <h2 className="flex items-center justify-center gap-2 text-lg font-extrabold sm:text-xl">
            <Leaf className="h-5 w-5 text-lime-400" />
            AI PLANT DOCTOR
          </h2>
          <p className="mt-2 text-sm font-bold tracking-wide text-emerald-300 sm:text-base">
            PLANT HEALTH SCANNER
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { type: 'leaf', image: '/assets/leaf-card.jpg', alt: 'Leaf scan option' },
            { type: 'stem', image: '/assets/stem-card.jpg', alt: 'Stem scan option' },
            { type: 'root', image: '/assets/root-card.jpg', alt: 'Root scan option' }
          ].map(({ type, image, alt }) => (
            <button
              key={type}
              type="button"
              onClick={() => handleScanTypeChange(type)}
              disabled={isScanning}
              aria-pressed={scanType === type}
              aria-label={t[type]}
              className={`mx-auto w-full max-w-[125px] overflow-hidden rounded-xl border-2 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 ${
                scanType === type ? 'border-lime-300 shadow-lg shadow-emerald-950/40' : 'border-white/80'
              }`}
            >
              <span className="relative block">
                <img src={image} alt={alt} className="block h-auto w-full" />
                <span className="absolute inset-x-1 bottom-1 flex h-5 items-center justify-center bg-white text-sm font-extrabold uppercase tracking-wide text-emerald-950">
                  {t[type]}
                </span>
              </span>
            </button>
          ))}
        </div>

        <p className="mt-4 text-center text-sm font-semibold text-white/90">
          Scan · Diagnose · Protect · Grow
        </p>
      </section>

      {/* Header Bar */}
      <header className="bg-white/80 backdrop-blur-md border-b border-emerald-100/80 px-6 py-4 flex flex-wrap items-center justify-end gap-4 shadow-sm">
        {/* Action Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          {scanResult && (
            <button
              onClick={handleResetScan}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-emerald-700 bg-slate-100 hover:bg-emerald-50 rounded-xl border border-slate-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.newScan}
            </button>
          )}

          {/* Target Type Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            {['leaf', 'stem', 'root', 'flower', 'fruit'].map((type) => (
              <button
                key={type}
                onClick={() => handleScanTypeChange(type)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                  scanType === type ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t[type]}
              </button>
            ))}
          </div>

          {/* Multilingual Selector */}
          <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200 shadow-inner">
            <Globe className="w-4 h-4 text-emerald-600 ml-2" />
            <select 
              value={language}
              onChange={handleLanguageChange}
              className="bg-transparent text-slate-700 text-xs font-bold pr-3 py-1 rounded-lg border-none focus:ring-0 cursor-pointer outline-none"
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
      </header>

      <section className="mx-3 mt-3 sm:mx-6" aria-labelledby="coverage-title">
        <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
          <h3 id="coverage-title" className="mb-3 text-sm font-extrabold text-emerald-900">
            {t.coverageTitle}
          </h3>
          {(() => {
            const categoryOptions = {
              crops: ['Rice', 'Wheat', 'Cotton', 'Chilli', 'Tomato', 'Maize'],
              trees: ['Mango', 'Neem', 'Coconut', 'Banana', 'Guava'],
              plants: ['Indoor', 'Garden', 'Medicinal', 'Ornamental'],
              plantParts: [
                { label: t.leaf, value: 'leaf' },
                { label: t.stem, value: 'stem' },
                { label: t.root, value: 'root' },
                { label: t.flower, value: 'flower' },
                { label: t.fruit, value: 'fruit' }
              ]
            };
            const categoryMeta = [
              { key: 'crops', icon: '🌾', label: t.crops },
              { key: 'trees', icon: '🌳', label: t.trees },
              { key: 'plants', icon: '🌱', label: t.plants },
              { key: 'plantParts', icon: '🍃', label: t.plantParts }
            ];
            const options = categoryOptions[selectedCategory];

            return (
              <>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {categoryMeta.map((category) => (
                    <button
                      key={category.key}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(category.key);
                        const firstOption = categoryOptions[category.key][0];
                        setSelectedOption(typeof firstOption === 'string' ? firstOption : firstOption.value);
                        if (category.key === 'plantParts' && typeof firstOption === 'object') {
                          setScanType(firstOption.value);
                        }
                      }}
                      className={`rounded-xl border px-3 py-2 text-sm font-bold transition ${
                        selectedCategory === category.key
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:border-emerald-400'
                      }`}
                    >
                      <span className="mr-1">{category.icon}</span>{category.label}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {options.map((option) => {
                    const label = typeof option === 'string' ? option : option.label;
                    const value = typeof option === 'string' ? option : option.value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => {
                          setSelectedOption(value);
                          if (selectedCategory === 'plantParts') setScanType(value);
                        }}
                        className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                          selectedOption === value
                            ? 'border-emerald-700 bg-emerald-100 text-emerald-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-400'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </>
            );
          })()}
        </div>
      </section>

      {/* Stats Metric Bar */}
      <div className="bg-white/60 backdrop-blur-md border-b border-emerald-100 px-6 py-3">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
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
        </div>
      </div>

      {/* Main Container */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6" id="pdf-report-area">
        
        {/* Left Section - Scanner Controls */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white/90 backdrop-blur-sm p-5 rounded-2xl border border-emerald-100 shadow-sm">
            <h3 className="mb-3 text-sm font-bold text-slate-800">{triageText.title}</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {[
                {
                  key: 'soilFeel',
                  label: triageText.soilFeel,
                  options: [
                    { value: 'dry', label: triageText.dry },
                    { value: 'moist', label: triageText.moist },
                    { value: 'wet', label: triageText.wet }
                  ]
                },
                {
                  key: 'leafAge',
                  label: triageText.leafAge,
                  options: [
                    { value: 'young', label: triageText.young },
                    { value: 'mature', label: triageText.mature },
                    { value: 'old', label: triageText.old }
                  ]
                },
                {
                  key: 'sunlight',
                  label: triageText.sunlight,
                  options: [
                    { value: 'full_sun', label: triageText.fullSun },
                    { value: 'partial_shade', label: triageText.partialShade },
                    { value: 'shade', label: triageText.shade }
                  ]
                }
              ].map(({ key, label, options }) => (
                <label key={key} className="flex flex-col gap-1 text-left">
                  <span className="text-xs font-semibold text-slate-600">{label}</span>
                  <select
                    value={triage[key]}
                    onChange={(event) => setTriage((current) => ({ ...current, [key]: event.target.value }))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="">{triageText.notSelected}</option>
                    {options.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            {currentFile && (
              <button
                type="button"
                onClick={() => executeScan(currentFile, language, scanType, triage)}
                disabled={isScanning}
                className="mt-4 w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isScanning ? t.scanning : triageText.reanalyze}
              </button>
            )}
          </div>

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
                <h3 className="text-lg font-bold text-slate-900 mb-1">{t.scanTitle} {t[scanType]}</h3>
                <p className="text-xs text-slate-500 mb-6 max-w-xs">{t.scanSub}</p>

                <input type="file" ref={fileInputRef} onChange={(e) => e.target.files[0] && handleScan(e.target.files[0])} accept="image/*" className="hidden" />

                <div className="flex gap-3 w-full max-w-xs">
                  <button
                    onClick={() => setIsCameraOpen(true)}
                    disabled={isScanning}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    <Camera className="w-4 h-4" />
                    {t.openCamera}
                  </button>

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isScanning}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    <Upload className="w-4 h-4" />
                    {isScanning ? t.scanning : t.chooseFile}
                  </button>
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