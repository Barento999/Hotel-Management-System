import api from '../utils/api';

const customerService = {
  getAll: (params) => api.get('/customers', { params }),

  getById: (id) => api.get(`/customers/${id}`),

  create: (data) => api.post('/customers', data),

  update: (id, data) => api.put(`/customers/${id}`, data),

  delete: (id) => api.delete(`/customers/${id}`),

  getBookings: (id, params) => api.get(`/customers/${id}/bookings`, { params }),
};

export default customerService;
