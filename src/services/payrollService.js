import api from '../utils/api';

const payrollService = {
  getAll: (params) => api.get('/payroll', { params }),

  process: (data) => api.post('/payroll/process', data),

  update: (id, data) => api.put(`/payroll/${id}`, data),

  downloadPayslip: (id) =>
    api.get(`/payroll/${id}/payslip`, { responseType: 'blob' }),
};

export default payrollService;
