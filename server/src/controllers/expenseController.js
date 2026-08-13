import expenseService from '../services/expenseService.js';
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
    const result = await expenseService.getAll(filters, { page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.expenses, result.pagination.total, page, limit);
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
    const stats = await expenseService.getStats(filters);
    return success(res, stats);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function create(req, res) {
  try {
    const expense = await expenseService.create({
      ...req.body,
      recordedBy: req.user.id,
    });
    return success(res, expense, 'Expense recorded', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function update(req, res) {
  try {
    const expense = await expenseService.update(req.params.id, req.body);
    return success(res, expense, 'Expense updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function remove(req, res) {
  try {
    const result = await expenseService.remove(req.params.id);
    return success(res, result, 'Expense deleted');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export default { getAll, getStats, create, update, remove };
