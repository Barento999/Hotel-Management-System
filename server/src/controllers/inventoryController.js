import inventoryService from '../services/inventoryService.js';
import { success, error, paginated } from '../utils/response.js';
import { parsePagination } from '../utils/pagination.js';

export async function getCategories(req, res) {
  try {
    const categories = await inventoryService.getCategories();
    return success(res, categories);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function createCategory(req, res) {
  try {
    const category = await inventoryService.createCategory(req.body);
    return success(res, category, 'Category created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function updateCategory(req, res) {
  try {
    const category = await inventoryService.updateCategory(req.params.id, req.body);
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
      branchId: req.query.branchId,
      supplierId: req.query.supplierId,
      search: req.query.search,
      lowStock: req.query.lowStock,
    };
    const result = await inventoryService.getItems(filters, { page, limit, skip, sortBy, sortOrder });
    return paginated(res, result.items, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function createItem(req, res) {
  try {
    const item = await inventoryService.createItem(req.body);
    return success(res, item, 'Inventory item created', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function updateItem(req, res) {
  try {
    const item = await inventoryService.updateItem(req.params.id, req.body);
    return success(res, item, 'Inventory item updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function recordTransaction(req, res) {
  try {
    const transaction = await inventoryService.recordTransaction({
      ...req.body,
      performedBy: req.user.id,
    });
    return success(res, transaction, 'Transaction recorded', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function getLowStock(req, res) {
  try {
    const items = await inventoryService.getLowStockItems();
    return success(res, items);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getTransactions(req, res) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filters = {
      type: req.query.type,
      itemId: req.query.itemId,
      search: req.query.search,
    };
    const result = await inventoryService.getTransactions(filters, { page, limit, skip });
    return paginated(res, result.transactions, result.pagination.total, page, limit);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export default { getCategories, createCategory, updateCategory, getItems, createItem, updateItem, recordTransaction, getLowStock, getTransactions };
