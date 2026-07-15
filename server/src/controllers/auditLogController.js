import auditLogService from '../services/auditLogService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getAll(req, res) {
  try {
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(req.query);
    const filters = {
      userId: req.query.userId,
      action: req.query.action,
      entity: req.query.entity,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    };
    const result = await auditLogService.getAll(filters, { page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.logs, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export default { getAll };
