import api from '../utils/api';

const attendanceService = {
  getAll: (params) => api.get('/attendance', { params }),

  checkIn: (data) => api.post('/attendance/check-in', data),

  checkOut: (id, data) => api.patch(`/attendance/${id}/check-out`, data),

  update: (id, data) => api.put(`/attendance/${id}`, data),
};

export default attendanceService;
