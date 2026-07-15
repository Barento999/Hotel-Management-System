import api from '../utils/api';

const settingsService = {
  getHotelInfo: () => api.get('/settings/hotel-info'),

  updateHotelInfo: (data) => api.put('/settings/hotel-info', data),

  getBranches: (params) => api.get('/settings/branches', { params }),

  createBranch: (data) => api.post('/settings/branches', data),

  updateBranch: (id, data) => api.put(`/settings/branches/${id}`, data),
};

export default settingsService;
