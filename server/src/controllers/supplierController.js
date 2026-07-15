import supplierService from '../services/supplierService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getAll(req, res) {
  try {
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(req.query);
    const result = await supplierService.getAll({ page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.suppliers, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getById(req, res) {
  try {
    const supplier = await supplierService.getById(req.params.id);
    return success(res, supplier);
  } catch (err) {
    return error(res, err.message, err.statusCode || 404);
  }
}

export async function create(req, res) {
  try {
    const supplier = await supplierService.create(req.body);
    return success(res, supplier, 'Supplier created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function update(req, res) {
  try {
    const supplier = await supplierService.update(req.params.id, req.body);
    return success(res, supplier, 'Supplier updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function remove(req, res) {
  try {
    await supplierService.delete(req.params.id);
    return success(res, null, 'Supplier deleted');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export default { getAll, getById, create, update, remove };
