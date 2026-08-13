import purchaseService from '../services/purchaseService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getAll(req, res) {
  try {
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(req.query);
    const filters = {
      supplierId: req.query.supplierId,
      status: req.query.status,
      search: req.query.search,
    };
    const result = await purchaseService.getAll(filters, { page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.purchases, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getById(req, res) {
  try {
    const purchase = await purchaseService.getById(req.params.id);
    return success(res, purchase);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function create(req, res) {
  try {
    const purchase = await purchaseService.create(req.body, req.user.id);
    return success(res, purchase, 'Purchase order created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function updateStatus(req, res) {
  try {
    const purchase = await purchaseService.updateStatus(req.params.id, req.body.status, {
      recordedBy: req.user.id,
    });
    return success(res, purchase, `Purchase order marked as ${req.body.status}`);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function remove(req, res) {
  try {
    const result = await purchaseService.remove(req.params.id);
    return success(res, result, 'Purchase order deleted');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export default { getAll, getById, create, updateStatus, remove };
