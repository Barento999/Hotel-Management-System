import paymentService from '../services/paymentService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getAll(req, res) {
  try {
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(req.query);
    const filters = {
      status: req.query.status,
      paymentMethod: req.query.paymentMethod,
      bookingId: req.query.bookingId,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    };
    const result = await paymentService.getAllPayments(filters, { page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.payments, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getStats(req, res) {
  try {
    const stats = await paymentService.getPaymentStats();
    return success(res, stats);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function create(req, res) {
  try {
    const payment = await paymentService.createPayment({
      ...req.body,
      processedBy: req.user.id,
    });
    return success(res, payment, 'Payment created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function refund(req, res) {
  try {
    const payment = await paymentService.processRefund(req.params.id);
    return success(res, payment, 'Payment refunded');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export default { getAll, getStats, create, refund };
