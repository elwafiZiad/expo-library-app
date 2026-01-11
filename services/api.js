import axios from 'axios';
import { Platform } from 'react-native';

// ⚠️ Set your machine IP for real devices (or leave as-is for discovery)
const LOCAL_IP = '192.168.1.9';
const PORT = 3000;
const ANDROID_EMULATOR_HOST = '10.0.2.2';
const GENYMOTION_HOST = '10.0.3.2';

const buildUrl = host => `http://${host}:${PORT}`;

const getCandidates = () => {
  const platform = Platform.OS;
  if (platform === 'android') {
    return [buildUrl(ANDROID_EMULATOR_HOST), buildUrl(GENYMOTION_HOST), buildUrl(LOCAL_IP)];
  }
  if (platform === 'ios') {
    // Prefer the machine LAN IP first so physical iOS devices reach the host.
    return [buildUrl(LOCAL_IP), buildUrl('localhost')];
  }
  return [buildUrl(LOCAL_IP)];
};

// Export a default guess so existing imports won't break.
export const API_BASE_URL = getCandidates()[0];

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  config => {
    console.log('📡 API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  error => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  response => {
    console.log('✅ API Response:', response.status, response.config.url, 'baseURL=', api.defaults.baseURL);
    return response;
  },
  error => {
    console.error('❌ API Error:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
      console.error('Response URL:', error.config?.url, 'baseURL=', api.defaults.baseURL);
    } else if (error.request) {
      console.error('No response received. Check if API is running.');
      console.error('Tried request:', (error.config && {
        method: error.config.method,
        url: error.config.url,
        baseURL: api.defaults.baseURL,
        timeout: error.config.timeout,
      }) || error.request);
    } else {
      console.error('Request setup error:', error.config || error);
    }
    return Promise.reject(error);
  }
);

export default api;

// Attempts to detect a reachable API host from common candidates and
// updates `api.defaults.baseURL` to the first one that responds.
export async function configureApi({ timeout = 1500 } = {}) {
  const candidates = getCandidates();
  for (const candidate of candidates) {
    try {
      // quick HEAD/GET to test reachability
      const res = await axios.get(candidate, { timeout });
      if (res && (res.status >= 200 && res.status < 500)) {
        api.defaults.baseURL = candidate;
        console.log('🔗 API configured to', candidate);
        return candidate;
      }
    } catch (err) {
      console.debug('probe failed for', candidate, err.message || err);
    }
  }

  // fallback to last candidate (usually LOCAL_IP)
  const fallback = candidates[candidates.length - 1];
  api.defaults.baseURL = fallback;
  console.warn('⚠️ Could not probe hosts; falling back to', fallback);
  return fallback;
}

export function getApiBaseUrl() {
  return api.defaults.baseURL;
}