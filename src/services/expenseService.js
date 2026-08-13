import api from '../utils/api';

const expenseService = {
  getAll: (params) => api.get('/expenses', { params }),

  create: (data) => api.post('/expenses', data),

  update: (id, data) => api.put(`/expenses/${id}`, data),

  remove: (id) => api.delete(`/expenses/${id}`),

  getStats: (params) => api.get('/expenses/stats', { params }),
};

export default expenseService;
