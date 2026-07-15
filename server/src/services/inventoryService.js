import { prisma } from '../config/database.js';

export const inventoryService = {
  async getCategories() {
    const categories = await prisma.inventoryCategory.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { items: true } },
      },
    });
    return categories;
  },

  async createCategory(data) {
    const existing = await prisma.inventoryCategory.findFirst({
      where: { name: data.name },
    });
    if (existing) {
      throw new Error('Category name already exists');
    }

    const category = await prisma.inventoryCategory.create({
      data: {
        name: data.name,
        description: data.description || null,
      },
    });

    return category;
  },

  async updateCategory(id, data) {
    const category = await prisma.inventoryCategory.findUnique({ where: { id } });
    if (!category) {
      throw new Error('Category not found');
    }

    if (data.name && data.name !== category.name) {
      const existing = await prisma.inventoryCategory.findFirst({
        where: { name: data.name, id: { not: id } },
      });
      if (existing) {
        throw new Error('Category name already exists');
      }
    }

    return await prisma.inventoryCategory.update({
      where: { id },
      data: {
        name: data.name || category.name,
        description: data.description !== undefined ? data.description : category.description,
      },
    });
  },

  async getItems(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const { categoryId, branchId, supplierId, search, lowStock } = filters;

    const where = {};
    if (categoryId) where.categoryId = categoryId;
    if (branchId) where.branchId = branchId;
    if (supplierId) where.supplierId = supplierId;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { barcode: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (lowStock === 'true' || lowStock === true) {
      where.quantity = { lte: prisma.inventoryItem.fields.minimumStock };
    }

    const [items, total] = await Promise.all([
      prisma.inventoryItem.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          category: { select: { id: true, name: true } },
          supplier: { select: { id: true, name: true } },
          branch: { select: { id: true, name: true } },
        },
      }),
      prisma.inventoryItem.count({ where }),
    ]);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    };
  },

  async createItem(data) {
    const category = await prisma.inventoryCategory.findUnique({ where: { id: data.categoryId } });
    if (!category) {
      throw new Error('Category not found');
    }

    if (data.supplierId) {
      const supplier = await prisma.supplier.findUnique({ where: { id: data.supplierId } });
      if (!supplier) {
        throw new Error('Supplier not found');
      }
    }

    const item = await prisma.inventoryItem.create({
      data: {
        name: data.name,
        description: data.description || null,
        categoryId: data.categoryId,
        unit: data.unit,
        quantity: data.quantity || 0,
        minimumStock: data.minimumStock || 0,
        costPrice: data.costPrice,
        sellingPrice: data.sellingPrice || null,
        supplierId: data.supplierId || null,
        barcode: data.barcode || null,
        branchId: data.branchId,
      },
      include: {
        category: { select: { id: true, name: true } },
        supplier: { select: { id: true, name: true } },
      },
    });

    return item;
  },

  async updateItem(id, data) {
    const item = await prisma.inventoryItem.findUnique({ where: { id } });
    if (!item) {
      throw new Error('Item not found');
    }

    const updated = await prisma.inventoryItem.update({
      where: { id },
      data,
      include: {
        category: { select: { id: true, name: true } },
        supplier: { select: { id: true, name: true } },
      },
    });

    return updated;
  },

  async recordTransaction(data) {
    const item = await prisma.inventoryItem.findUnique({ where: { id: data.itemId } });
    if (!item) {
      throw new Error('Item not found');
    }

    let newQuantity = item.quantity;

    if (data.type === 'IN') {
      newQuantity += data.quantity;
    } else if (data.type === 'OUT') {
      if (data.quantity > item.quantity) {
        throw new Error('Insufficient stock');
      }
      newQuantity -= data.quantity;
    } else if (data.type === 'ADJUSTMENT') {
      newQuantity = data.quantity;
    }

    const result = await prisma.$transaction(async (tx) => {
      const transaction = await tx.stockTransaction.create({
        data: {
          itemId: data.itemId,
          type: data.type,
          quantity: data.quantity,
          reference: data.reference || null,
          performedBy: data.performedBy || null,
          notes: data.notes || null,
        },
      });

      await tx.inventoryItem.update({
        where: { id: data.itemId },
        data: { quantity: newQuantity },
      });

      return transaction;
    });

    return result;
  },

  async getLowStockItems() {
    const items = await prisma.inventoryItem.findMany({
      where: {
        quantity: { lte: prisma.inventoryItem.fields.minimumStock },
      },
      include: {
        category: { select: { id: true, name: true } },
        supplier: { select: { id: true, name: true, phone: true, email: true } },
        branch: { select: { id: true, name: true } },
      },
      orderBy: { quantity: 'asc' },
    });

    return items;
  },

  async getTransactions(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0 } = pagination;
    const { type, itemId, search } = filters;

    const where = {};
    if (type) where.type = type;
    if (itemId) where.itemId = itemId;
    if (search) {
      where.OR = [
        { reference: { contains: search, mode: 'insensitive' } },
        { item: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [transactions, total] = await Promise.all([
      prisma.stockTransaction.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          item: { select: { id: true, name: true } },
          performer: { select: { id: true, fullName: true } },
        },
      }),
      prisma.stockTransaction.count({ where }),
    ]);

    return {
      transactions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  },
};

export default inventoryService;
