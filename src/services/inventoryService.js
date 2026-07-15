import api from '../utils/api';

const inventoryService = {
  getCategories: (params) => api.get('/inventory/categories', { params }),

  createCategory: (data) => api.post('/inventory/categories', data),

  updateCategory: (id, data) => api.put(`/inventory/categories/${id}`, data),

  getItems: (params) => api.get('/inventory/items', { params }),

  createItem: (data) => api.post('/inventory/items', data),

  updateItem: (id, data) => api.put(`/inventory/items/${id}`, data),

  getTransactions: (params) => api.get('/inventory/transactions', { params }),

  createTransaction: (data) => api.post('/inventory/transactions', data),

  getLowStock: (params) => api.get('/inventory/low-stock', { params }),
};

export default inventoryService;
