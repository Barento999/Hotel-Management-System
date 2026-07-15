import api from '../utils/api';

const bookingService = {
  getAll: (params) => api.get('/bookings', { params }),

  getById: (id) => api.get(`/bookings/${id}`),

  create: (data) => api.post('/bookings', data),

  checkIn: (id, data) => api.patch(`/bookings/${id}/check-in`, data),

  checkOut: (id, data) => api.patch(`/bookings/${id}/check-out`, data),

  cancel: (id, data) => api.patch(`/bookings/${id}/cancel`, data),

  getStats: () => api.get('/bookings/stats'),
};

export default bookingService;
