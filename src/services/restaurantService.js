import api from '../utils/api';

const restaurantService = {
  getCategories: (params) => api.get('/restaurant/categories', { params }),

  createCategory: (data) => api.post('/restaurant/categories', data),

  updateCategory: (id, data) => api.put(`/restaurant/categories/${id}`, data),

  getItems: (params) => api.get('/restaurant/items', { params }),

  createItem: (data) => api.post('/restaurant/items', data),

  updateItem: (id, data) => api.put(`/restaurant/items/${id}`, data),

  getOrders: (params) => api.get('/restaurant/orders', { params }),

  getOrder: (id) => api.get(`/restaurant/orders/${id}`),

  createOrder: (data) => api.post('/restaurant/orders', data),

  updateOrderStatus: (id, data) => api.patch(`/restaurant/orders/${id}/status`, data),
};

export default restaurantService;
