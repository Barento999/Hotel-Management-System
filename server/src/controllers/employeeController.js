import employeeService from '../services/employeeService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getAll(req, res) {
  try {
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(req.query);
    const filters = {
      departmentId: req.query.departmentId,
      branchId: req.query.branchId,
      isActive: req.query.isActive,
      search: req.query.search,
    };
    const result = await employeeService.getAllEmployees(filters, { page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.employees, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getById(req, res) {
  try {
    const employee = await employeeService.getEmployeeById(req.params.id);
    return success(res, employee);
  } catch (err) {
    return error(res, err.message, err.statusCode || 404);
  }
}

export async function create(req, res) {
  try {
    const employee = await employeeService.createEmployee(req.body);
    return success(res, employee, 'Employee created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function update(req, res) {
  try {
    const employee = await employeeService.updateEmployee(req.params.id, req.body);
    return success(res, employee, 'Employee updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function remove(req, res) {
  try {
    await employeeService.deleteEmployee(req.params.id);
    return success(res, null, 'Employee deleted');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export default { getAll, getById, create, update, remove };
