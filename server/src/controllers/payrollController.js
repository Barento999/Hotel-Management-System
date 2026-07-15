import payrollService from '../services/payrollService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getAll(req, res) {
  try {
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(req.query);
    const filters = {
      employeeId: req.query.employeeId,
      month: req.query.month,
      year: req.query.year,
      status: req.query.status,
    };
    const result = await payrollService.getAll(filters, { page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.payrolls, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function processPayroll(req, res) {
  try {
    const { employeeId, month, year, ...data } = req.body;
    const payroll = await payrollService.processPayroll(employeeId, month, year, data);
    return success(res, payroll, 'Payroll processed', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function update(req, res) {
  try {
    const payroll = await payrollService.update(req.params.id, req.body);
    return success(res, payroll, 'Payroll updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function getPayslip(req, res) {
  try {
    const pdfBuffer = await payrollService.generatePayslip(req.params.id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="payslip-${req.params.id}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });
    return res.send(pdfBuffer);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export default { getAll, processPayroll, update, getPayslip };
