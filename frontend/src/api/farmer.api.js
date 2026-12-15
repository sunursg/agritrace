import api from './axios';

export const farmerApi = {
  getDashboard: () => api.get('/farmer/dashboard').then((r) => r.data),

  // Lahan
  getLands: (params) => api.get('/lands', { params }).then((r) => r.data),
  getLandById: (id) => api.get(`/lands/${id}`).then((r) => r.data),
  createLand: (formData) =>
    api
      .post('/lands', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  updateLand: (id, formData) =>
    api
      .put(`/lands/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  updateLandStatus: (id, status) =>
    api.patch(`/lands/${id}/status`, { status }).then((r) => r.data),
  deleteLand: (id) => api.delete(`/lands/${id}`).then((r) => r.data),

  // Produk
  getProducts: (params) => api.get('/products', { params }).then((r) => r.data),
  getProductById: (id) => api.get(`/products/${id}`).then((r) => r.data),
  createProduct: (formData) =>
    api
      .post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  updateProduct: (id, formData) =>
    api
      .put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  deleteProduct: (id) => api.delete(`/products/${id}`).then((r) => r.data),

  // Batch
  getBatches: (params) => api.get('/batches', { params }).then((r) => r.data),
  getBatchById: (id) => api.get(`/batches/${id}`).then((r) => r.data),
  createBatch: (payload) => api.post('/batches', payload).then((r) => r.data),
  updateBatch: (id, payload) => api.put(`/batches/${id}`, payload).then((r) => r.data),
  deleteBatch: (id) => api.delete(`/batches/${id}`).then((r) => r.data),
  completeBatch: (id) => api.patch(`/batches/${id}/complete`).then((r) => r.data),

  // Proses Produksi
  createProcess: (batchId, formData) =>
    api
      .post(`/batches/${batchId}/processes`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  updateProcess: (id, formData) =>
    api
      .put(`/processes/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  deleteProcess: (id) => api.delete(`/processes/${id}`).then((r) => r.data),

  // Panen (Lot)
  createHarvest: (batchId, payload) =>
    api.post(`/batches/${batchId}/harvests`, payload).then((r) => r.data),
  updateHarvest: (id, payload) => api.put(`/harvests/${id}`, payload).then((r) => r.data),
  deleteHarvest: (id) => api.delete(`/harvests/${id}`).then((r) => r.data),

  // QR Code
  generateQr: (harvestId) => api.post(`/harvests/${harvestId}/qr`).then((r) => r.data),
  getQrCodes: (params) => api.get('/qr-codes', { params }).then((r) => r.data),
  getQrDetail: (id) => api.get(`/qr-codes/${id}`).then((r) => r.data),
  downloadQrBlob: async (id, format = 'png') => {
    const response = await api.get(`/qr-codes/${id}/download`, {
      params: { format },
      responseType: 'blob',
    });
    const disposition = response.headers['content-disposition'] || '';
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const filename = match ? match[1] : `AgriTrace-QR-${id}.${format}`;

    const blobUrl = window.URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
  },
};
