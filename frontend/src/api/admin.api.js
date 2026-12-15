import api from './axios';

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  getUsers: (params) => api.get('/admin/users', { params }).then((r) => r.data),
  getUserDetail: (id) => api.get(`/admin/users/${id}`).then((r) => r.data),
  createAdmin: (payload) => api.post('/admin/users', payload).then((r) => r.data),
  verifyFarmer: (id, payload) => api.patch(`/admin/users/${id}/verify`, payload).then((r) => r.data),
  updateUserStatus: (id, payload) =>
    api.patch(`/admin/users/${id}/status`, payload).then((r) => r.data),
  resetUserPassword: (id, payload = {}) =>
    api.post(`/admin/users/${id}/reset-password`, payload).then((r) => r.data),

  getQrCodes: (params) => api.get('/admin/qr-codes', { params }).then((r) => r.data),
  moderateQrStatus: (id, payload) =>
    api.patch(`/admin/qr-codes/${id}/status`, payload).then((r) => r.data),

  getAllLands: (params) => api.get('/admin/lands', { params }).then((r) => r.data),
  getAllBatches: (params) => api.get('/admin/batches', { params }).then((r) => r.data),
  getBatchDetail: (id) => api.get(`/admin/batches/${id}`).then((r) => r.data),
  getScanLogs: (params) => api.get('/admin/scan-logs', { params }).then((r) => r.data),
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }).then((r) => r.data),
};
