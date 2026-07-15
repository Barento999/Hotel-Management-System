import roomTypeService from '../services/roomTypeService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getAll(req, res) {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const filters = { search: req.query.search };
    const result = await roomTypeService.getAll({ page, limit, skip: offset });
    return paginated(res, result.roomTypes, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getById(req, res) {
  try {
    const roomType = await roomTypeService.getById(req.params.id);
    if (!roomType) return error(res, 'Room type not found', 404);
    return success(res, roomType);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function create(req, res) {
  try {
    const roomType = await roomTypeService.create(req.body);
    return success(res, roomType, 'Room type created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function update(req, res) {
  try {
    const roomType = await roomTypeService.update(req.params.id, req.body);
    if (!roomType) return error(res, 'Room type not found', 404);
    return success(res, roomType, 'Room type updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function remove(req, res) {
  try {
    const roomType = await roomTypeService.delete(req.params.id);
    if (!roomType) return error(res, 'Room type not found', 404);
    return success(res, null, 'Room type deleted');
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export default {
  getAll,
  getById,
  create,
  update,
  remove,
};
