import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';
import connectDB from './config/db.js';
import ScanLog from './models/ScanLog.js';
import { generateWithModelFallback } from './gemini.js';

dotenv.config();

const app = express();

// Enable dynamic CORS for all Vercel deployment subdomains and local development
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true); // Allow non-browser tools (Postman, curl)
    if (origin.endsWith('.vercel.app') || origin.includes('localhost')) {
      return callback(null, true);
    }
    callback(new Error('Blocked by CORS policy'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Ensure preflight requests are handled explicitly
app.options('*', cors());

// Initialize Gemini API client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || process.env.GROQ_API_KEY
});
const SCAN_TYPES = ['all', 'leaf', 'stem', 'root', 'flower', 'fruit', 'seed'];
const PLANT_CATEGORIES = {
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
const PLANT_CATEGORY_LABELS = {
  crops: 'crop',
  trees: 'tree',
  plants: 'plant type',
  seeds: 'seed',
  plantParts: 'plant part',
  allInOne: 'plant, crop, tree, seed, or plant part'
};
const TRIAGE_CHOICES = {
  soilFeel: ['dry', 'moist', 'wet'],
  leafAge: ['young', 'mature', 'old'],
  sunlight: ['full_sun', 'partial_shade', 'shade']
};

// Increase JSON and URL-encoded body size limit to handle raw Base64 image payloads safely
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

// Helper function to fetch live scan statistics
const getUpdatedStats = async () => {
  try {
    const totalScans = await ScanLog.countDocuments();
    const healthyCount = await ScanLog.countDocuments({ healthScore: { $gte: 75 } });
    const diseasedCount = Math.max(0, totalScans - healthyCount);
    const confidenceStats = await ScanLog.aggregate([
      { $match: { diagnosisConfidence: { $exists: true, $gte: 0, $lte: 100 } } },
      { $group: { _id: null, averageConfidence: { $avg: '$diagnosisConfidence' } } }
    ]);
    const averageConfidence = confidenceStats[0]?.averageConfidence;
    return {
      totalScans,
      healthyCount,
      diseasedCount,
      accuracyRate: Number.isFinite(averageConfidence) ? Math.round(averageConfidence) : null
    };
  } catch (err) {
    console.warn('⚠️ Database stats query failed, serving defaults:', err.message);
    return { totalScans: 0, healthyCount: 0, diseasedCount: 0, accuracyRate: null };
  }
};

// GET Route: Fetch global stats
app.get('/api/stats', async (req, res) => {
  await connectDB();
  const stats = await getUpdatedStats();
  res.status(200).json({ success: true, stats });
});

// POST Route: Process plant image scanning via Base64
app.post('/api/scan', async (req, res) => {
  try {
    await connectDB();

    const {
      imageBase64,
      mimeType = 'image/jpeg',
      language = 'en',
      scanType = 'leaf',
      plantCategory,
      plantSelection,
      seedAnalysisMode = 'general',
      triage = {}
    } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ success: false, error: 'No image data provided.' });
    }

    if (!SCAN_TYPES.includes(scanType)) {
      return res.status(400).json({ success: false, error: 'Invalid scan type. Choose all, leaf, stem, root, flower, fruit, or seed.' });
    }

    if (!['general', 'grading'].includes(seedAnalysisMode)) {
      return res.status(400).json({ success: false, error: 'Invalid seed analysis mode.' });
    }

    if (plantCategory !== undefined || plantSelection !== undefined) {
      if (
        !Object.prototype.hasOwnProperty.call(PLANT_CATEGORIES, plantCategory)
        || !PLANT_CATEGORIES[plantCategory].includes(plantSelection)
      ) {
        return res.status(400).json({ success: false, error: 'Invalid plant category or selection.' });
      }
    }

    if (!triage || typeof triage !== 'object' || Array.isArray(triage)) {
      return res.status(400).json({ success: false, error: 'Invalid triage data.' });
    }

    const normalizedTriage = {};
    for (const [field, allowedValues] of Object.entries(TRIAGE_CHOICES)) {
      const value = triage[field];
      if (value !== undefined && value !== null && value !== '' && !allowedValues.includes(value)) {
        return res.status(400).json({ success: false, error: `Invalid triage value for ${field}.` });
      }
      if (value) normalizedTriage[field] = value;
    }

    // Clean data URL prefix if present in the base64 payload
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');

    console.log(`🔍 Processing ${scanType} image in language '${language}' with Gemini Vision...`);

    const partInstructions = {
      all: 'Inspect all visible plant parts and symptoms in the image.',
      leaf: 'Focus on visible leaf symptoms such as spots, discoloration, curling, holes, mildew, and wilting.',
      stem: 'Focus on the stem or trunk, including bark or surface lesions, cankers, cracks, discoloration, rot, swelling, and wilting. Do not diagnose from leaf symptoms unless they are visible.',
      root: 'Focus on visible roots, including rot, discoloration, lesions, knots, dryness, and root structure. Do not diagnose from leaves or stems unless they are visible.',
      flower: 'Focus on visible flowers, including petals, buds, blossoms, discoloration, spots, wilting, rot, pests, and abnormal growth.',
      fruit: 'Focus on visible fruits, including spots, lesions, rot, cracking, discoloration, pests, deformation, and premature drop.',
      seed: 'Focus on visible seeds, including shape, size, color, coat damage, mold, rot, cracks, insect damage, germination stage, and viability indicators.'
    };
    const selectedPlantKind = plantCategory === 'allInOne'
      ? Object.keys(PLANT_CATEGORIES).find((category) => (
        category !== 'allInOne' && PLANT_CATEGORIES[category].includes(plantSelection)
      ))
      : plantCategory;
    const selectedPlantContext = plantCategory === 'allInOne' && plantSelection === 'all'
      ? 'The user selected All-in-One without narrowing to a specific item. Identify any visible crop, tree, seed, or plant and inspect all visible plant material based on the image.'
      : plantCategory === 'allInOne' && plantSelection === 'seed'
        ? 'The user selected seed analysis. Inspect visible seeds, seed coats, damage, mold, insect activity, cracks, and germination indicators.'
      : plantCategory && plantSelection
        ? `The user selected ${PLANT_CATEGORY_LABELS[selectedPlantKind]} "${plantSelection}". Use this as a clue, but verify it against the image. If the image conflicts with the selection, describe the mismatch and do not assume the selected plant is present.`
        : 'No plant category or selection was provided.';
    const triageContext = [
      ['Soil feel', normalizedTriage.soilFeel],
      ['Leaf age', normalizedTriage.leafAge],
      ['Sunlight', normalizedTriage.sunlight]
    ]
      .filter(([, value]) => value)
      .map(([label, value]) => `${label}: ${value.replace(/_/g, ' ')}`)
      .join('\n') || 'No triage observations were provided.';
    const seedGradingInstructions = scanType === 'seed' && seedAnalysisMode === 'grading'
      ? 'Provide a visual seed grade as Good, Fair, Poor, or Insufficient visual evidence, and a concise quality assessment based only on visible size uniformity, shape, color, cracks, shriveling, visible mold, pest damage, and debris. Call this a visual estimate, not an official or certified grade. Do not infer germination rate, viability, genetic purity, moisture content, or internal damage from the photo; explain that laboratory or germination testing is needed for those.'
      : 'For seedGrade and seedQualityAssessment, return empty strings unless seed analysis mode is grading.';
    const promptText = `You are an expert plant pathologist and botanist. Diagnose the ${scanType === 'all' ? 'plant' : scanType} shown in the image. ${partInstructions[scanType]}
Accuracy rules:
1. Identify the plant species before naming a disease.
2. Distinguish visible evidence from assumptions. Do not invent a species or disease when evidence is weak.
3. If the species or exact disease cannot be confirmed, use "Unidentified plant" or "Uncertain diagnosis" and explain the limitation.
4. Prefer a conservative common disease category when one exact pathogen cannot be confirmed.
5. Do not diagnose based only on general color or poor-quality, cropped, obstructed, or unrelated images.
6. Assign confidence from 0 to 100 based on visible evidence and species certainty; values below 60 require uncertainty in the diagnosis.
7. If the selected plant part is not visible, do not claim a symptom or disease for that part.
8. Use the user's selected plant category and option as context when identifying the plant and preparing care advice:
${selectedPlantContext}
Use these grower-provided observations as supporting context only; visible image evidence remains primary:
${triageContext}

Care and treatment recommendation rules:
1. Make each recommendation specific to the identified plant, visible symptoms, diagnosis confidence, and grower observations; avoid generic boilerplate. Keep each card concise and practical.
2. Watering schedule: give a condition-based watering trigger and method, including how to check soil moisture and account for drainage, recent rain, or heat. Use the reported soil feel. Do not prescribe daily watering or an exact volume unless clearly appropriate for this plant and context; if soil is wet, advise against adding water until it drains and dries appropriately.
3. Suitable soil: give plant-specific soil texture, drainage, and pH guidance only when reliably known. Do not claim soil pH or composition can be determined from the photo; qualify this as general guidance and recommend soil testing when specifics are uncertain.
4. Organic solution: suggest a low-risk, evidence-based method that matches the identified problem, such as sanitation, removing affected material, or an appropriate labeled organic product. State how to apply it only when reliable; do not invent recipes or recommend household mixtures as plant-safe. If the plant is healthy or the diagnosis is uncertain, say that treatment is not currently warranted and give a safe next step.
5. Chemical spray: recommend a spray only when a treatable pest or disease is supported by the evidence and diagnosis confidence is at least 60. Name a suitable active ingredient or product class only when confident it targets the identified problem and is appropriate for the plant; never invent a brand, dose, dilution, or spray interval. Put the standard generic active-ingredient name in chemicalName only when confidently recommending one; otherwise return an empty string. Tell the grower to use only a locally registered product labeled for that plant and target, and follow its directions, protective equipment requirements, re-entry and pre-harvest intervals, pollinator precautions, and weather restrictions. If the plant is healthy, the diagnosis is uncertain, or no spray is justified, state in the selected language that a chemical spray is not recommended and give the reason.
6. Prevention: provide two or three prioritized steps tailored to the likely problem, such as sanitation, airflow and spacing, careful watering, crop rotation where relevant, resistant varieties, or monitoring. Avoid steps that do not apply to the identified plant.
7. For healthy plants, state that no treatment is needed and provide maintenance and prevention advice. For uncertain diagnoses, clearly label recommendations as general and avoid chemical treatment.
8. For seed scans only, include seedBenefits with practical benefits or common uses of the identified seed/crop. Do not claim that benefits, germination, or soil pH can be confirmed from the photo. If the seed identity is uncertain, make that uncertainty clear and avoid crop-specific claims. For non-seed scans, return an empty string for seedBenefits.

${seedGradingInstructions}
Provide natural-language output in language code "${language}". Keep scientific binomials and pesticide active-ingredient names in their standard form; translate the explanatory text.

Return ONLY a raw JSON object matching this structure EXACTLY:
{
  "commonPlantName": "Common plant name in ${language}",
  "scientificName": "Scientific binomial or closest confirmed taxonomic name, or Unknown",
  "plantName": "Common plant name followed by scientific name in parentheses",
  "diagnosisName": "Exact disease name or Healthy",
  "healthScore": 85,
  "healthStatus": "Healthy or diagnosis name in ${language}",
  "diagnosisConfidence": 85,
  "evidenceObserved": "Key visible evidence supporting the diagnosis in ${language}",
  "uncertainty": "What could not be confirmed or why diagnosis is uncertain in ${language}",
  "seedBenefits": "Practical benefits or common uses of the identified seed/crop in ${language}, or empty string when this is not a seed scan",
  "suitableSoil": "Suitable soil texture, drainage, and pH guidance for the identified crop in ${language}, or empty string when this is not a seed scan",
  "seedGrade": "Visual seed grade: Good, Fair, Poor, or Insufficient visual evidence, translated to ${language}, or empty string unless grading mode is selected",
  "seedQualityAssessment": "Visual seed-quality assessment and limits of photo-based assessment in ${language}, or empty string unless grading mode is selected",
  "possibleAlternatives": ["Possible alternative diagnosis 1", "Possible alternative diagnosis 2"],
  "speechSummary": "2-sentence diagnostic summary for speech synthesis in ${language}",
  "careRequirements": {
    "watering": "Plant-specific, condition-based watering schedule and moisture check in ${language}",
    "soil": "Suitable soil texture, drainage, and pH guidance when reliably known, with a reminder that this is general and not measured from the image, in ${language}",
    "temperature": "Temperature range",
    "sunlight": "Sunlight advice in ${language}"
  },
  "treatmentCards": {
    "organicSolution": "Diagnosis-specific organic or low-risk treatment, or why none is warranted, in ${language}",
    "chemicalSpray": "Evidence-based spray guidance with safety precautions, or why spray is not recommended, in ${language}",
    "chemicalName": "Standard generic active-ingredient name, or empty string if no spray is recommended",
    "prevention": "Two or three diagnosis-specific prevention actions in ${language}"
  }
}`;

    const response = await generateWithModelFallback(ai, [
      { inlineData: { mimeType, data: cleanBase64 } },
      promptText
    ]);

    const analysisText = response.text;
    const cleanedJson = analysisText.replace(/```json/g, '').replace(/```/g, '').trim();
    const aiAnalysis = JSON.parse(cleanedJson);
    const diagnosisConfidence = Number.isFinite(Number(aiAnalysis.diagnosisConfidence))
      ? Math.max(0, Math.min(100, Math.round(Number(aiAnalysis.diagnosisConfidence))))
      : 0;
    const diagnosisName = aiAnalysis.diagnosisName || aiAnalysis.healthStatus || 'Uncertain diagnosis';
    const commonPlantName = aiAnalysis.commonPlantName || 'Unidentified plant';
    const scientificName = aiAnalysis.scientificName || 'Unknown';
    aiAnalysis.diagnosisName = diagnosisName;
    aiAnalysis.commonPlantName = commonPlantName;
    aiAnalysis.scientificName = scientificName;
    aiAnalysis.plantName = aiAnalysis.plantName || (scientificName === 'Unknown'
      ? commonPlantName
      : `${commonPlantName} (${scientificName})`);
    aiAnalysis.diagnosisConfidence = diagnosisConfidence;
    aiAnalysis.healthStatus = aiAnalysis.healthStatus || diagnosisName;
    aiAnalysis.evidenceObserved = aiAnalysis.evidenceObserved || 'No reliable visible evidence was confirmed.';
    aiAnalysis.uncertainty = aiAnalysis.uncertainty || (diagnosisConfidence < 60
      ? 'Species or diagnosis could not be confirmed with the available image.'
      : 'No major uncertainty stated.');
    aiAnalysis.seedBenefits = typeof aiAnalysis.seedBenefits === 'string' ? aiAnalysis.seedBenefits : '';
    aiAnalysis.suitableSoil = typeof aiAnalysis.suitableSoil === 'string' ? aiAnalysis.suitableSoil : '';
    aiAnalysis.seedGrade = typeof aiAnalysis.seedGrade === 'string' ? aiAnalysis.seedGrade : '';
    aiAnalysis.seedQualityAssessment = typeof aiAnalysis.seedQualityAssessment === 'string'
      ? aiAnalysis.seedQualityAssessment
      : '';
    aiAnalysis.possibleAlternatives = Array.isArray(aiAnalysis.possibleAlternatives)
      ? aiAnalysis.possibleAlternatives
      : [];

    // Persist scan logs to database
    try {
      const newLog = new ScanLog({
        plantName: aiAnalysis.plantName,
        healthStatus: aiAnalysis.healthStatus,
        healthScore: aiAnalysis.healthScore,
        diagnosisName: aiAnalysis.diagnosisName,
        commonPlantName: aiAnalysis.commonPlantName,
        scientificName: aiAnalysis.scientificName,
        diagnosisConfidence,
        evidenceObserved: aiAnalysis.evidenceObserved,
        uncertainty: aiAnalysis.uncertainty,
        seedBenefits: aiAnalysis.seedBenefits,
        suitableSoil: aiAnalysis.suitableSoil,
        seedAnalysisMode: scanType === 'seed' ? seedAnalysisMode : 'general',
        seedGrade: aiAnalysis.seedGrade,
        seedQualityAssessment: aiAnalysis.seedQualityAssessment,
        possibleAlternatives: aiAnalysis.possibleAlternatives,
        speechSummary: aiAnalysis.speechSummary,
        languageUsed: language,
        scanType: scanType,
        plantCategory,
        plantSelection,
        triage: Object.keys(normalizedTriage).length ? normalizedTriage : undefined,
        careRequirements: aiAnalysis.careRequirements,
        treatmentCards: aiAnalysis.treatmentCards
      });
      await newLog.save();
    } catch (dbErr) {
      console.warn('⚠️ Log save failed:', dbErr.message);
    }

    const updatedStats = await getUpdatedStats();

    console.log(`✅ AI Diagnosis Completed: ${aiAnalysis.plantName}`);

    res.status(200).json({
      success: true,
      data: aiAnalysis,
      updatedStats
    });

  } catch (error) {
    console.error('\n❌ --- DETAILED SCAN ERROR ---');
    console.error(error.stack || error);
    console.error('-----------------------------\n');

    const status = Number(error?.status ?? error?.statusCode ?? error?.error?.code);
    const isTemporaryProviderError = status === 429
      || status === 503
      || error?.error?.status === 'UNAVAILABLE'
      || /high demand|overload|temporar(il)?y unavailable/i.test(error?.message || '');

    res.status(isTemporaryProviderError ? 503 : 500).json({
      success: false,
      error: isTemporaryProviderError
        ? 'The AI model is temporarily busy or overloaded. Please wait a moment and try again.'
        : (error.message || 'AI Processing Failed')
    });
  }
});

// Vercel invokes the exported app; other hosts need a listening server.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, async () => {
    console.log(`🚀 Dr. Plant AI Server listening locally on port ${PORT}`);
    try {
      await connectDB();
    } catch (err) {
      console.error('⚠️ Initial database connection warning:', err.message);
    }
  });
}

// Export app for Vercel Serverless Function routing
export default app;
