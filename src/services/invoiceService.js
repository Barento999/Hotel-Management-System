import api from '../utils/api';

const invoiceService = {
  getAll: (params) => api.get('/invoices', { params }),

  getById: (id) => api.get(`/invoices/${id}`),

  create: (data) => api.post('/invoices', data),

  update: (id, data) => api.put(`/invoices/${id}`, data),

  downloadPDF: (id) =>
    api.get(`/invoices/${id}/pdf`, { responseType: 'blob' }),
};

export default invoiceService;
