import restaurantService from '../services/restaurantService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getCategories(req, res) {
  try {
    const categories = await restaurantService.getCategories();
    return success(res, categories);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function createCategory(req, res) {
  try {
    const category = await restaurantService.createCategory(req.body);
    return success(res, category, 'Category created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function updateCategory(req, res) {
  try {
    const category = await restaurantService.updateCategory(req.params.id, req.body);
    return success(res, category, 'Category updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function getItems(req, res) {
  try {
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(req.query);
    const filters = {
      categoryId: req.query.categoryId,
      isAvailable: req.query.isAvailable,
      search: req.query.search,
    };
    const result = await restaurantService.getItems(filters, { page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.items, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function createItem(req, res) {
  try {
    const item = await restaurantService.createItem(req.body);
    return success(res, item, 'Menu item created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function updateItem(req, res) {
  try {
    const item = await restaurantService.updateItem(req.params.id, req.body);
    return success(res, item, 'Menu item updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function getOrders(req, res) {
  try {
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(req.query);
    const filters = {
      status: req.query.status,
      customerId: req.query.customerId,
      bookingId: req.query.bookingId,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    };
    const result = await restaurantService.getOrders(filters, { page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.orders, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function createOrder(req, res) {
  try {
    const order = await restaurantService.createOrder({
      ...req.body,
      createdBy: req.user.id,
    });
    return success(res, order, 'Order created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body;
    const order = await restaurantService.updateOrderStatus(req.params.id, status);
    return success(res, order, 'Order status updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function getOrderById(req, res) {
  try {
    const order = await restaurantService.getOrderById(req.params.id);
    return success(res, order);
  } catch (err) {
    return error(res, err.message, err.statusCode || 404);
  }
}

export default {
  getCategories,
  createCategory,
  updateCategory,
  getItems,
  createItem,
  updateItem,
  getOrders,
  createOrder,
  updateOrderStatus,
  getOrderById,
};
