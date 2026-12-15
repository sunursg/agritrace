import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('agritrace_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const code = error.response?.data?.code;
    const isAuthLoginEndpoint = error.config?.url?.includes('/auth/login');

    if (!isAuthLoginEndpoint && (status === 401 || code === 'ACCOUNT_INACTIVE')) {
      localStorage.removeItem('agritrace_token');
      localStorage.removeItem('agritrace_user');
      window.dispatchEvent(new CustomEvent('agritrace:unauthorized', { detail: error.response?.data }));
    }

    return Promise.reject(error);
  }
);

export const extractErrorMessage = (error, fallback = 'Terjadi kesalahan. Silakan coba lagi.') => {
  if (!error) return fallback;
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ERR_NETWORK') {
    return 'Tidak dapat terhubung ke server AgriTrace. Pastikan server backend sedang berjalan.';
  }
  return error.message || fallback;
};

export default api;
