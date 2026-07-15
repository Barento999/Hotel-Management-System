import bookingService from '../services/bookingService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getAll(req, res) {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const filters = {
      status: req.query.status,
      customerId: req.query.customerId,
      roomId: req.query.roomId,
      checkInDate: req.query.checkInDate,
      checkOutDate: req.query.checkOutDate,
      search: req.query.search,
    };
    const result = await bookingService.getAll(filters, { page, limit, skip: offset });
    return paginated(res, result.bookings, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getById(req, res) {
  try {
    const booking = await bookingService.getById(req.params.id);
    if (!booking) return error(res, 'Booking not found', 404);
    return success(res, booking);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function create(req, res) {
  try {
    const booking = await bookingService.create({
      ...req.body,
      createdBy: req.user.id,
    });
    return success(res, booking, 'Booking created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function checkIn(req, res) {
  try {
    const booking = await bookingService.checkIn(req.params.id, req.user.id);
    if (!booking) return error(res, 'Booking not found', 404);
    return success(res, booking, 'Checked in successfully');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function checkOut(req, res) {
  try {
    const booking = await bookingService.checkOut(req.params.id, req.user.id);
    if (!booking) return error(res, 'Booking not found', 404);
    return success(res, booking, 'Checked out successfully');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function cancel(req, res) {
  try {
    const booking = await bookingService.cancel(req.params.id, req.user.id);
    if (!booking) return error(res, 'Booking not found', 404);
    return success(res, booking, 'Booking cancelled');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function getStats(req, res) {
  try {
    const stats = await bookingService.getStats();
    return success(res, stats);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export default {
  getAll,
  getById,
  create,
  checkIn,
  checkOut,
  cancel,
  getStats,
};
