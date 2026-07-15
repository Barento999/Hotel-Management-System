import reportService from '../services/reportService.js';
import { success, error } from '../utils/response.js';

export async function daily(req, res) {
  try {
    const date = req.query.date ? new Date(req.query.date) : new Date();
    const report = await reportService.getDailyReport(date);
    return success(res, report);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function weekly(req, res) {
  try {
    const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date();
    const report = await reportService.getWeeklyReport(startDate);
    return success(res, report);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function monthly(req, res) {
  try {
    const now = new Date();
    const month = parseInt(req.query.month, 10) || now.getMonth() + 1;
    const year = parseInt(req.query.year, 10) || now.getFullYear();
    const report = await reportService.getMonthlyReport(month, year);
    return success(res, report);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function yearly(req, res) {
  try {
    const year = parseInt(req.query.year, 10) || new Date().getFullYear();
    const report = await reportService.getYearlyReport(year);
    return success(res, report);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function occupancy(req, res) {
  try {
    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      branchId: req.query.branchId,
    };
    const report = await reportService.getOccupancyReport(filters);
    return success(res, report);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function revenue(req, res) {
  try {
    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      branchId: req.query.branchId,
      category: req.query.category,
    };
    const report = await reportService.getRevenueReport(filters);
    return success(res, report);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function guests(req, res) {
  try {
    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    };
    const report = await reportService.getGuestReport(filters);
    return success(res, report);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function inventory(req, res) {
  try {
    const filters = {
      branchId: req.query.branchId,
      categoryId: req.query.categoryId,
    };
    const report = await reportService.getInventoryReport(filters);
    return success(res, report);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function staff(req, res) {
  try {
    const filters = {
      departmentId: req.query.departmentId,
      branchId: req.query.branchId,
    };
    const report = await reportService.getStaffReport(filters);
    return success(res, report);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function expenses(req, res) {
  try {
    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      branchId: req.query.branchId,
      category: req.query.category,
    };
    const report = await reportService.getExpenseReport(filters);
    return success(res, report);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function restaurant(req, res) {
  try {
    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      categoryId: req.query.categoryId,
    };
    const report = await reportService.getRestaurantReport(filters);
    return success(res, report);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export default { daily, weekly, monthly, yearly, occupancy, revenue, guests, inventory, staff, expenses, restaurant };
