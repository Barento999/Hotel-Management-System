import api from '../utils/api';

const portalService = {
  getProfile: () => api.get('/customer-portal/me'),

  updateProfile: (data) => api.put('/customer-portal/me', data),

  getBookings: () => api.get('/customer-portal/bookings'),

  getInvoices: () => api.get('/customer-portal/invoices'),
};

export default portalService;
