import api from '../utils/api';

const paymentService = {
  getAll: (params) => api.get('/payments', { params }),

  create: (data) => api.post('/payments', data),

  getStats: (params) => api.get('/payments/stats', { params }),

  refund: (id, data) => api.post(`/payments/${id}/refund`, data),
};

export default paymentService;
