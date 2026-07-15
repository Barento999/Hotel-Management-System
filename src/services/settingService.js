import api from '../utils/api';

const settingService = {
  getAll: (params) => api.get('/settings', { params }),

  getByCategory: (category) => api.get(`/settings/${category}`),

  set: (data) => api.put('/settings', data),
};

export default settingService;
