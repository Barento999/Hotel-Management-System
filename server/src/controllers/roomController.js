import roomService from '../services/roomService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getAll(req, res) {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const filters = {
      roomTypeId: req.query.roomTypeId,
      status: req.query.status,
      floor: req.query.floor,
      minPrice: req.query.minPrice,
      maxPrice: req.query.maxPrice,
      search: req.query.search,
    };
    const result = await roomService.getAll(filters, { page, limit, skip: offset });
    return paginated(res, result.rooms, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getById(req, res) {
  try {
    const room = await roomService.getById(req.params.id);
    if (!room) return error(res, 'Room not found', 404);
    return success(res, room);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function create(req, res) {
  try {
    const room = await roomService.create(req.body);
    return success(res, room, 'Room created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function update(req, res) {
  try {
    const room = await roomService.update(req.params.id, req.body);
    if (!room) return error(res, 'Room not found', 404);
    return success(res, room, 'Room updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function remove(req, res) {
  try {
    const room = await roomService.remove(req.params.id);
    if (!room) return error(res, 'Room not found', 404);
    return success(res, null, 'Room deleted');
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getStats(req, res) {
  try {
    const stats = await roomService.getStats();
    return success(res, stats);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function updateStatus(req, res) {
  try {
    const { status } = req.body;
    const room = await roomService.updateStatus(req.params.id, status);
    if (!room) return error(res, 'Room not found', 404);
    return success(res, room, 'Room status updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export default {
  getAll,
  getById,
  create,
  update,
  remove,
  getStats,
  updateStatus,
};
