import departmentService from '../services/departmentService.js';
import { success, error } from '../utils/response.js';

export async function getAll(req, res) {
  try {
    const departments = await departmentService.getAll();
    return success(res, departments);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getById(req, res) {
  try {
    const department = await departmentService.getById(req.params.id);
    return success(res, department);
  } catch (err) {
    return error(res, err.message, err.statusCode || 404);
  }
}

export async function create(req, res) {
  try {
    const department = await departmentService.create(req.body);
    return success(res, department, 'Department created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function update(req, res) {
  try {
    const department = await departmentService.update(req.params.id, req.body);
    return success(res, department, 'Department updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function remove(req, res) {
  try {
    await departmentService.delete(req.params.id);
    return success(res, null, 'Department deleted');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export default { getAll, getById, create, update, remove };
