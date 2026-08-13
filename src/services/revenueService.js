import api from '../utils/api';

const revenueService = {
  getAll: (params) => api.get('/revenues', { params }),

  create: (data) => api.post('/revenues', data),

  update: (id, data) => api.put(`/revenues/${id}`, data),

  remove: (id) => api.delete(`/revenues/${id}`),

  getStats: (params) => api.get('/revenues/stats', { params }),
};

export default revenueService;
