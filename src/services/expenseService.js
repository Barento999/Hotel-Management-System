import api from '../utils/api';

const expenseService = {
  getAll: (params) => api.get('/expenses', { params }),

  create: (data) => api.post('/expenses', data),

  getStats: (params) => api.get('/expenses/stats', { params }),
};

export default expenseService;
