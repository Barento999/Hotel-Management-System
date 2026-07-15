import api from '../utils/api';

const reportService = {
  daily: (params) => api.get('/reports/daily', { params }),

  weekly: (params) => api.get('/reports/weekly', { params }),

  monthly: (params) => api.get('/reports/monthly', { params }),

  yearly: (params) => api.get('/reports/yearly', { params }),

  occupancy: (params) => api.get('/reports/occupancy', { params }),

  revenue: (params) => api.get('/reports/revenue', { params }),

  guest: (params) => api.get('/reports/guests', { params }),

  inventory: (params) => api.get('/reports/inventory', { params }),

  staff: (params) => api.get('/reports/staff', { params }),

  expense: (params) => api.get('/reports/expenses', { params }),

  restaurant: (params) => api.get('/reports/restaurant', { params }),
};

export default reportService;
