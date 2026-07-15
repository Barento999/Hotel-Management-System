import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const restaurantRepository = {
  async findAllCategories() {
    try {
      return await prisma.restaurantCategory.findMany({
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: { items: true },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error finding restaurant categories: ${error.message}`);
    }
  },

  async findCategoryById(id) {
    try {
      return await prisma.restaurantCategory.findUnique({
        where: { id },
        include: {
          items: {
            orderBy: { name: 'asc' },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error finding restaurant category: ${error.message}`);
    }
  },

  async createCategory(data) {
    try {
      return await prisma.restaurantCategory.create({ data });
    } catch (error) {
      throw new Error(`Error creating restaurant category: ${error.message}`);
    }
  },

  async updateCategory(id, data) {
    try {
      return await prisma.restaurantCategory.update({ where: { id }, data });
    } catch (error) {
      throw new Error(`Error updating restaurant category: ${error.message}`);
    }
  },

  async findAllItems(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
      const { categoryId, isAvailable, search } = filters;

      const where = {};
      if (categoryId) where.categoryId = categoryId;
      if (isAvailable !== undefined) where.isAvailable = isAvailable;
      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }

      const [items, total] = await Promise.all([
        prisma.restaurantItem.findMany({
          where,
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
            category: {
              select: { id: true, name: true },
            },
          },
        }),
        prisma.restaurantItem.count({ where }),
      ]);

      return {
        items,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding restaurant items: ${error.message}`);
    }
  },

  async findItemById(id) {
    try {
      return await prisma.restaurantItem.findUnique({
        where: { id },
        include: {
          category: true,
        },
      });
    } catch (error) {
      throw new Error(`Error finding restaurant item: ${error.message}`);
    }
  },

  async createItem(data) {
    try {
      return await prisma.restaurantItem.create({
        data,
        include: { category: true },
      });
    } catch (error) {
      throw new Error(`Error creating restaurant item: ${error.message}`);
    }
  },

  async updateItem(id, data) {
    try {
      return await prisma.restaurantItem.update({
        where: { id },
        data,
        include: { category: true },
      });
    } catch (error) {
      throw new Error(`Error updating restaurant item: ${error.message}`);
    }
  },

  async findAllOrders(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
      const { status, bookingId, customerId, search } = filters;

      const where = {};
      if (status) where.status = status;
      if (bookingId) where.bookingId = bookingId;
      if (customerId) where.customerId = customerId;
      if (search) {
        where.OR = [
          { orderNumber: { contains: search, mode: 'insensitive' } },
          { tableNumber: { contains: search, mode: 'insensitive' } },
        ];
      }

      const [orders, total] = await Promise.all([
        prisma.restaurantOrder.findMany({
          where,
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
            items: {
              include: {
                item: {
                  select: { name: true, price: true },
                },
              },
            },
            customer: {
              select: {
                id: true,
                user: { select: { fullName: true } },
              },
            },
            booking: {
              select: {
                id: true,
                bookingNumber: true,
              },
            },
          },
        }),
        prisma.restaurantOrder.count({ where }),
      ]);

      return {
        orders,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding restaurant orders: ${error.message}`);
    }
  },

  async findOrderById(id) {
    try {
      return await prisma.restaurantOrder.findUnique({
        where: { id },
        include: {
          items: {
            include: {
              item: true,
            },
          },
          customer: {
            include: {
              user: {
                select: { fullName: true, email: true, phone: true },
              },
            },
          },
          booking: true,
        },
      });
    } catch (error) {
      throw new Error(`Error finding restaurant order: ${error.message}`);
    }
  },

  async createOrder(data) {
    try {
      return await prisma.restaurantOrder.create({
        data,
        include: {
          items: {
            include: {
              item: true,
            },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error creating restaurant order: ${error.message}`);
    }
  },

  async updateOrderStatus(id, status) {
    try {
      return await prisma.restaurantOrder.update({
        where: { id },
        data: { status },
        include: {
          items: {
            include: {
              item: true,
            },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error updating restaurant order status: ${error.message}`);
    }
  },
};

export default restaurantRepository;
