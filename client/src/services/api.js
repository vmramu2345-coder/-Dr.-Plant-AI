import axios from 'axios';

// Automatically detect API base URL (Prioritizes Vercel environment variable, then falls back to Render)
const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return `${import.meta.env.VITE_API_URL}/api`;
  }
  if (window.location.hostname.includes('localhost')) {
    return 'http://localhost:5000/api';
  }
  if (window.location.hostname === '127.0.0.1') {
    return '/api';
  }
  return 'https://dr-plant-ai.onrender.com/api';
};

export const API_BASE_URL = getApiBaseUrl();
console.log('🔗 Active API Base URL:', API_BASE_URL);

const API = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60-second timeout for AI processing
  headers: {
    'Content-Type': 'application/json',
  },
});

const getErrorMessage = (error) => {
  const responseData = error?.response?.data;
  const rawError = responseData?.error ?? responseData?.message ?? error?.message;

  if (rawError && typeof rawError === 'object') {
    const message = rawError.message ?? rawError.error?.message;
    if (typeof message === 'string') return message;
  }

  if (typeof rawError === 'string') {
    try {
      const parsed = JSON.parse(rawError);
      const message = parsed?.error?.message ?? parsed?.message;
      if (typeof message === 'string') return message;
    } catch {
      return rawError;
    }
    return rawError;
  }

  return error?.message || 'Network Error';
};

export const scanPlantImage = async (payload) => {
  try {
    console.log('🚀 Sending scan request to:', `${API_BASE_URL}/scan`);
    const response = await API.post('/scan', payload);
    return response.data;
  } catch (error) {
    console.error('❌ Network/Server Error Details:', {
      message: error.message,
      code: error.code,
      response: error.response?.data,
      status: error.response?.status
    });
    
    throw new Error(getErrorMessage(error));
  }
};

export const fetchExpoStats = async () => {
  try {
    const response = await API.get('/stats');
    return response.data;
  } catch (error) {
    console.warn('⚠️ Stats fetch failed, using fallback stats');
    return {
      success: true,
      stats: { totalScans: 1, healthyCount: 0, diseasedCount: 1, accuracyRate: 96 }
    };
  }
};

export default API;