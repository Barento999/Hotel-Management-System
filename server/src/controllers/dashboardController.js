import dashboardService from '../services/dashboardService.js';
import { success, error } from '../utils/response.js';

export async function getStats(req, res) {
  try {
    const stats = await dashboardService.getDashboardStats();
    return success(res, stats);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getMonthlyRevenue(req, res) {
  try {
    const data = await dashboardService.getMonthlyRevenue();
    return success(res, data);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getRoomTypeStats(req, res) {
  try {
    const stats = await dashboardService.getRoomTypeStats();
    return success(res, stats);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getRecentActivity(req, res) {
  try {
    const activity = await dashboardService.getRecentActivity();
    return success(res, activity);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getNotifications(req, res) {
  try {
    const result = await dashboardService.getNotifications(req.user.id);
    return success(res, result);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export default { getStats, getMonthlyRevenue, getRoomTypeStats, getRecentActivity, getNotifications };
