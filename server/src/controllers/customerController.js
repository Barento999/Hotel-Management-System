import customerService from '../services/customerService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getAll(req, res) {
  try {
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(req.query);
    const filters = { search: req.query.search, isVip: req.query.isVip, isBlacklisted: req.query.isBlacklisted };
    const result = await customerService.getAllCustomers(filters, { page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.customers, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getById(req, res) {
  try {
    const customer = await customerService.getCustomerById(req.params.id);
    return success(res, customer);
  } catch (err) {
    return error(res, err.message, err.statusCode || 404);
  }
}

export async function create(req, res) {
  try {
    const customer = await customerService.createCustomer(req.body);
    return success(res, customer, 'Customer created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function update(req, res) {
  try {
    const customer = await customerService.updateCustomer(req.params.id, req.body);
    return success(res, customer, 'Customer updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function remove(req, res) {
  try {
    await customerService.deleteCustomer(req.params.id);
    return success(res, null, 'Customer deleted');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function getBookings(req, res) {
  try {
    const bookings = await customerService.getCustomerBookings(req.params.id);
    return success(res, bookings);
  } catch (err) {
    return error(res, err.message, err.statusCode || 404);
  }
}

export default { getAll, getById, create, update, remove, getBookings };
