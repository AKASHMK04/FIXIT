import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
const SESSION_TOKEN_KEY = 'fixit_session_token';

export const setSessionToken = (token) => {
  if (token) {
    sessionStorage.setItem(SESSION_TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
  }
};

export const getSessionToken = () => sessionStorage.getItem(SESSION_TOKEN_KEY);

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = getSessionToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || 'Something went wrong. Please try again.';
    return Promise.reject({
      ...error,
      friendlyMessage: message,
      status: error.response?.status,
    });
  }
);

export const getMediaUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const base = API_BASE_URL.endsWith('/api') ? API_BASE_URL.slice(0, -4) : '';
  if (base && base.startsWith('http')) {
    return `${base}${path}`;
  }
  return path;
};

export default api;
