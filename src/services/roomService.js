import api from '../utils/api';

const roomService = {
  getAll: (params) => api.get('/rooms', { params }),

  getById: (id) => api.get(`/rooms/${id}`),

  create: (data) => api.post('/rooms', data),

  update: (id, data) => api.put(`/rooms/${id}`, data),

  delete: (id) => api.delete(`/rooms/${id}`),

  getStats: () => api.get('/rooms/stats'),

  updateStatus: (id, status) => api.patch(`/rooms/${id}/status`, { status }),
};

export default roomService;
