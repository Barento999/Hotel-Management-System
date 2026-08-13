import api from '../utils/api';

const purchaseService = {
  getAll: (params) => api.get('/purchases', { params }),

  getById: (id) => api.get(`/purchases/${id}`),

  create: (data) => api.post('/purchases', data),

  updateStatus: (id, status) => api.patch(`/purchases/${id}/status`, { status }),

  delete: (id) => api.delete(`/purchases/${id}`),
};

export default purchaseService;
