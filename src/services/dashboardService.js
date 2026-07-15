import api from '../utils/api';

const dashboardService = {
  getStats: () => api.get('/dashboard/stats'),

  getMonthlyRevenue: (params) => api.get('/dashboard/monthly-revenue', { params }),

  getRoomTypeStats: () => api.get('/dashboard/room-type-stats'),

  getRecentActivity: (params) => api.get('/dashboard/recent-activity', { params }),

  getNotifications: (params) => api.get('/dashboard/notifications', { params }),
};

export default dashboardService;
