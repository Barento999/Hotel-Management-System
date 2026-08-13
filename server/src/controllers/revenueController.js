import revenueService from '../services/revenueService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getAll(req, res) {
  try {
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(req.query);
    const filters = {
      category: req.query.category,
      branchId: req.query.branchId,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      search: req.query.search,
    };
    const result = await revenueService.getAll(filters, { page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.revenues, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getStats(req, res) {
  try {
    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      branchId: req.query.branchId,
      category: req.query.category,
    };
    const stats = await revenueService.getStats(filters);
    return success(res, stats);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function create(req, res) {
  try {
    const revenue = await revenueService.create({
      ...req.body,
      recordedBy: req.user.id,
    });
    return success(res, revenue, 'Revenue recorded', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function update(req, res) {
  try {
    const revenue = await revenueService.update(req.params.id, req.body);
    return success(res, revenue, 'Revenue updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function remove(req, res) {
  try {
    const result = await revenueService.remove(req.params.id);
    return success(res, result, 'Revenue deleted');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export default { getAll, getStats, create, update, remove };
