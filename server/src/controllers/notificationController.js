import notificationService from '../services/notificationService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getAll(req, res) {
  try {
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(req.query);
    const result = await notificationService.getAll(req.user.id, { page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.notifications, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getUnreadCount(req, res) {
  try {
    const result = await notificationService.getUnreadCount(req.user.id);
    return success(res, result);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function create(req, res) {
  try {
    const notification = await notificationService.create(req.body);
    return success(res, notification, 'Notification created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function markAsRead(req, res) {
  try {
    const notification = await notificationService.markAsRead(req.params.id);
    return success(res, notification, 'Notification marked as read');
  } catch (err) {
    return error(res, err.message, err.statusCode || 404);
  }
}

export async function markAllAsRead(req, res) {
  try {
    const result = await notificationService.markAllAsRead(req.user.id);
    return success(res, result);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export default { getAll, getUnreadCount, create, markAsRead, markAllAsRead };
