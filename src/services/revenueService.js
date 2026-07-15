import api from '../utils/api';

const revenueService = {
  getAll: (params) => api.get('/revenues', { params }),

  create: (data) => api.post('/revenues', data),

  getStats: (params) => api.get('/revenues/stats', { params }),
};

export default revenueService;
