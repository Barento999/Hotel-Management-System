import api from '../utils/api';

const maintenanceService = {
  getAll: (params) => api.get('/maintenance', { params }),

  getStats: () => api.get('/maintenance/stats'),

  create: (data) => api.post('/maintenance', data),

  update: (id, data) => api.put(`/maintenance/${id}`, data),

  assign: (id, employeeId) => api.patch(`/maintenance/${id}/assign`, { employeeId }),

  complete: (id, data) => api.patch(`/maintenance/${id}/complete`, data),

  delete: (id) => api.delete(`/maintenance/${id}`),
};

export default maintenanceService;
