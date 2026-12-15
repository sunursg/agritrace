import api from './axios';

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  forgotPassword: (payload) => api.post('/auth/forgot-password', payload).then((r) => r.data),
  resetPassword: (payload) => api.post('/auth/reset-password', payload).then((r) => r.data),
};

export const profileApi = {
  getProfile: () => api.get('/profile').then((r) => r.data),
  updateProfile: (formData) =>
    api
      .put('/profile', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  changePassword: (payload) => api.put('/profile/password', payload).then((r) => r.data),
};

export const traceApi = {
  traceByCode: (code) =>
    api.get(`/trace/${encodeURIComponent(code.trim())}`).then((r) => r.data),
};
