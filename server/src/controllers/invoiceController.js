import invoiceService from '../services/invoiceService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getAll(req, res) {
  try {
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(req.query);
    const filters = {
      status: req.query.status,
      customerId: req.query.customerId,
      bookingId: req.query.bookingId,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    };
    const result = await invoiceService.getAllInvoices(filters, { page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.invoices, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getById(req, res) {
  try {
    const invoice = await invoiceService.getInvoiceById(req.params.id);
    return success(res, invoice);
  } catch (err) {
    return error(res, err.message, err.statusCode || 404);
  }
}

export async function getPdf(req, res) {
  try {
    const pdfBuffer = await invoiceService.generateInvoicePDF(req.params.id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="invoice-${req.params.id}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });
    return res.send(pdfBuffer);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function create(req, res) {
  try {
    const invoice = await invoiceService.createInvoice(req.body);
    return success(res, invoice, 'Invoice created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function update(req, res) {
  try {
    const invoice = await invoiceService.updateInvoice(req.params.id, req.body);
    return success(res, invoice, 'Invoice updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export default { getAll, getById, getPdf, create, update };
