import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const inventoryRepository = {
  async findAllCategories() {
    try {
      return await prisma.inventoryCategory.findMany({
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: { items: true },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error finding inventory categories: ${error.message}`);
    }
  },

  async createCategory(data) {
    try {
      return await prisma.inventoryCategory.create({ data });
    } catch (error) {
      throw new Error(`Error creating inventory category: ${error.message}`);
    }
  },

  async updateCategory(id, data) {
    try {
      return await prisma.inventoryCategory.update({
        where: { id },
        data,
      });
    } catch (error) {
      throw new Error(`Error updating inventory category: ${error.message}`);
    }
  },

  async findAllItems(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
      const { categoryId, branchId, supplierId, search } = filters;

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

      const [items, total] = await Promise.all([
        prisma.inventoryItem.findMany({
          where,
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
            category: {
              select: { id: true, name: true },
            },
            supplier: {
              select: { id: true, name: true },
            },
          },
        }),
        prisma.inventoryItem.count({ where }),
      ]);

      return {
        items,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding inventory items: ${error.message}`);
    }
  },

  async findItemById(id) {
    try {
      return await prisma.inventoryItem.findUnique({
        where: { id },
        include: {
          category: true,
          supplier: true,
          branch: {
            select: { id: true, name: true },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error finding inventory item: ${error.message}`);
    }
  },

  async createItem(data) {
    try {
      return await prisma.inventoryItem.create({
        data,
        include: {
          category: true,
          supplier: true,
        },
      });
    } catch (error) {
      throw new Error(`Error creating inventory item: ${error.message}`);
    }
  },

  async updateItem(id, data) {
    try {
      return await prisma.inventoryItem.update({
        where: { id },
        data,
        include: {
          category: true,
          supplier: true,
        },
      });
    } catch (error) {
      throw new Error(`Error updating inventory item: ${error.message}`);
    }
  },

  async createTransaction(data) {
    try {
      const transaction = await prisma.stockTransaction.create({
        data,
        include: {
          item: {
            select: { id: true, name: true, quantity: true },
          },
          performer: {
            select: { id: true, fullName: true },
          },
        },
      });

      const quantityChange = data.type === 'OUT' ? -data.quantity : data.quantity;

      await prisma.inventoryItem.update({
        where: { id: data.itemId },
        data: {
          quantity: { increment: quantityChange },
        },
      });

      return transaction;
    } catch (error) {
      throw new Error(`Error creating stock transaction: ${error.message}`);
    }
  },

  async getLowStockItems(branchId) {
    try {
      const where = {
        quantity: { lte: undefined },
      };

      const allItems = await prisma.inventoryItem.findMany({
        where: branchId ? { branchId } : {},
        include: {
          category: { select: { name: true } },
          supplier: { select: { name: true } },
        },
        orderBy: { quantity: 'asc' },
      });

      return allItems.filter((item) => item.quantity <= item.minimumStock);
    } catch (error) {
      throw new Error(`Error finding low stock items: ${error.message}`);
    }
  },
};

export default inventoryRepository;
