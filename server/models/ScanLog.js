import mongoose from 'mongoose';

const scanLogSchema = new mongoose.Schema({
  plantName: {
    type: String,
    required: true,
  },
  commonPlantName: String,
  scientificName: String,
  diagnosisName: String,
  diagnosisConfidence: {
    type: Number,
    min: 0,
    max: 100,
  },
  evidenceObserved: String,
  uncertainty: String,
  seedBenefits: String,
  suitableSoil: String,
  seedAnalysisMode: {
    type: String,
    enum: ['general', 'grading'],
    default: 'general',
  },
  seedGrade: String,
  seedQualityAssessment: String,
  possibleAlternatives: [String],
  healthStatus: {
    type: String,
    required: true,
  },
  healthScore: {
    type: Number,
    required: true,
  },
  speechSummary: {
    type: String,
  },
  languageUsed: {
    type: String,
    default: 'en',
  },
  scanType: {
    type: String,
    enum: ['all', 'leaf', 'stem', 'root', 'flower', 'fruit', 'seed'],
    default: 'leaf',
  },
  plantCategory: {
    type: String,
    enum: ['crops', 'trees', 'plants', 'seeds', 'plantParts', 'allInOne'],
  },
  plantSelection: String,
  triage: {
    soilFeel: { type: String, enum: ['dry', 'moist', 'wet'] },
    leafAge: { type: String, enum: ['young', 'mature', 'old'] },
    sunlight: { type: String, enum: ['full_sun', 'partial_shade', 'shade'] },
  },
  careRequirements: {
    water: String,
    soil: String,
    temperature: String,
    sunlight: String,
  },
  treatmentCards: {
    organicSolution: String,
    chemicalSpray: String,
    chemicalName: String,
    organic: String,
    chemical: String,
    prevention: String,
  },
  scannedAt: {
    type: Date,
    default: Date.now,
  },
});

const ScanLog = mongoose.model('ScanLog', scanLogSchema);

export default ScanLog;
