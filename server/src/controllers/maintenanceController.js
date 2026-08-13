import maintenanceService from '../services/maintenanceService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getAll(req, res) {
  try {
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(req.query);
    const filters = {
      status: req.query.status,
      priority: req.query.priority,
      roomId: req.query.roomId,
      assignedTo: req.query.assignedTo,
    };
    const result = await maintenanceService.getAllTasks(filters, { page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.tasks, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getStats(req, res) {
  try {
    const stats = await maintenanceService.getStats();
    return success(res, stats);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function create(req, res) {
  try {
    const task = await maintenanceService.createTask(req.body);
    return success(res, task, 'Maintenance task created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function update(req, res) {
  try {
    const task = await maintenanceService.updateTask(req.params.id, req.body);
    return success(res, task, 'Task updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function assign(req, res) {
  try {
    const { employeeId } = req.body;
    const task = await maintenanceService.assignTask(req.params.id, employeeId);
    return success(res, task, 'Task assigned');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function complete(req, res) {
  try {
    const task = await maintenanceService.completeTask(req.params.id, req.body);
    return success(res, task, 'Task completed');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function remove(req, res) {
  try {
    const result = await maintenanceService.remove(req.params.id);
    return success(res, result, 'Task deleted');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export default { getAll, getStats, create, update, assign, complete, remove };
