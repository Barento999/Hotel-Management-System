import api from '../utils/api';

const auditLogService = {
  getAll: (params) => api.get('/audit-logs', { params }),
};

export default auditLogService;
