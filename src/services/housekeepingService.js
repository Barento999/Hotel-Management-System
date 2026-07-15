import api from '../utils/api';

const housekeepingService = {
  getAll: (params) => api.get('/housekeeping', { params }),

  create: (data) => api.post('/housekeeping', data),

  update: (id, data) => api.put(`/housekeeping/${id}`, data),

  assign: (id, data) => api.patch(`/housekeeping/${id}/assign`, data),

  complete: (id, data) => api.patch(`/housekeeping/${id}/complete`, data),

  getStats: () => api.get('/housekeeping/stats'),
};

export default housekeepingService;
