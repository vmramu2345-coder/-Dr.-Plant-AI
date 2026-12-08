import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';
import connectDB from './config/db.js';
import ScanLog from './models/ScanLog.js';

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
const SCAN_TYPES = ['all', 'leaf', 'stem', 'root', 'flower', 'fruit'];
const PLANT_CATEGORIES = {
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
const PLANT_CATEGORY_LABELS = {
  crops: 'crop',
  trees: 'tree',
  plants: 'plant type',
  plantParts: 'plant part',
  allInOne: 'plant, crop, tree, or plant part'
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
  await connectDB();

  try {
    const {
      imageBase64,
      mimeType = 'image/jpeg',
      language = 'en',
      scanType = 'leaf',
      plantCategory,
      plantSelection,
      triage = {}
    } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ success: false, error: 'No image data provided.' });
    }

    if (!SCAN_TYPES.includes(scanType)) {
      return res.status(400).json({ success: false, error: 'Invalid scan type. Choose all, leaf, stem, root, flower, or fruit.' });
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
      fruit: 'Focus on visible fruits, including spots, lesions, rot, cracking, discoloration, pests, deformation, and premature drop.'
    };
    const selectedPlantKind = plantCategory === 'allInOne'
      ? Object.keys(PLANT_CATEGORIES).find((category) => (
        category !== 'allInOne' && PLANT_CATEGORIES[category].includes(plantSelection)
      ))
      : plantCategory;
    const selectedPlantContext = plantCategory === 'allInOne' && plantSelection === 'all'
      ? 'The user selected All-in-One without narrowing to a specific item. Identify any visible crop, tree, or plant and inspect all visible plant parts based on the image.'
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
Provide all output string values strictly in language code: "${language}".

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
  "possibleAlternatives": ["Possible alternative diagnosis 1", "Possible alternative diagnosis 2"],
  "speechSummary": "2-sentence diagnostic summary for speech synthesis in ${language}",
  "careRequirements": {
    "watering": "Watering guidelines in ${language}",
    "temperature": "Temperature range",
    "sunlight": "Sunlight advice in ${language}"
  },
  "treatmentCards": {
    "organicSolution": "Organic treatment in ${language}",
    "chemicalSpray": "Chemical treatment in ${language}",
    "prevention": "Preventative steps in ${language}"
  }
}`;

    // Execute Gemini 2.5 Flash Multimodal request
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { inlineData: { mimeType: mimeType, data: cleanBase64 } },
        promptText
      ],
      config: { responseMimeType: 'application/json' }
    });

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

    res.status(500).json({
      success: false,
      error: error.message || 'AI Processing Failed'
    });
  }
});

// Local development fallback runner (Ignored by Vercel serverless runtime)
if (process.env.NODE_ENV !== 'production') {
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