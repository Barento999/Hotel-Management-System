import api from '../utils/api';

const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),

  register: (data) => api.post('/auth/register', data),

  getProfile: () => api.get('/auth/profile'),

  updateProfile: (data) => api.put('/auth/profile', data),

  changePassword: (data) => api.put('/auth/change-password', data),

  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),

  resetPassword: (data) => api.post('/auth/reset-password', data),

  refreshToken: () => api.post('/auth/refresh-token'),

  logout: () => api.post('/auth/logout'),
};

export default authService;
