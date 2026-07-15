import attendanceService from '../services/attendanceService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getAll(req, res) {
  try {
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(req.query);
    const filters = {
      employeeId: req.query.employeeId,
      status: req.query.status,
      date: req.query.date,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    };
    const result = await attendanceService.getAll(filters, { page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.attendances, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function checkIn(req, res) {
  try {
    const { employeeId } = req.body;
    const attendance = await attendanceService.checkIn(employeeId || req.user.id);
    return success(res, attendance, 'Checked in successfully');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function checkOut(req, res) {
  try {
    const { employeeId } = req.body;
    const attendance = await attendanceService.checkOut(employeeId || req.user.id);
    return success(res, attendance, 'Checked out successfully');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function update(req, res) {
  try {
    const attendance = await attendanceService.update(req.params.id, req.body);
    return success(res, attendance, 'Attendance updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export default { getAll, checkIn, checkOut, update };
