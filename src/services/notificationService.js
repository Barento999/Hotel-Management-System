import api from '../utils/api';

const notificationService = {
  getAll: (params) => api.get('/notifications', { params }),

  create: (data) => api.post('/notifications', data),

  markAsRead: (id) => api.patch(`/notifications/${id}/read`),

  markAllAsRead: () => api.patch('/notifications/read-all'),

  getUnreadCount: () => api.get('/notifications/unread-count'),
};

export default notificationService;
