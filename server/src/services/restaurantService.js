import { prisma } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

function generateOrderNumber() {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `RO-${dateStr}-${random}`;
}

export const restaurantService = {
  async getCategories() {
    const categories = await prisma.restaurantCategory.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { items: true } },
      },
    });
    return categories;
  },

  async createCategory(data) {
    const existing = await prisma.restaurantCategory.findFirst({
      where: { name: data.name },
    });
    if (existing) {
      throw new Error('Category name already exists');
    }

    const category = await prisma.restaurantCategory.create({
      data: {
        name: data.name,
        description: data.description || null,
        isActive: data.isActive !== undefined ? data.isActive : true,
      },
    });

    return category;
  },

  async updateCategory(id, data) {
    const category = await prisma.restaurantCategory.findUnique({ where: { id } });
    if (!category) {
      throw new Error('Category not found');
    }

    if (data.name && data.name !== category.name) {
      const duplicate = await prisma.restaurantCategory.findFirst({
        where: { name: data.name, id: { not: id } },
      });
      if (duplicate) {
        throw new Error('Category name already exists');
      }
    }

    const updated = await prisma.restaurantCategory.update({
      where: { id },
      data,
    });

    return updated;
  },

  async getItems(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const { categoryId, isAvailable, search } = filters;

    const where = {};
    if (categoryId) where.categoryId = categoryId;
    if (isAvailable !== undefined) where.isAvailable = isAvailable === 'true' || isAvailable === true;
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
          category: { select: { id: true, name: true } },
        },
      }),
      prisma.restaurantItem.count({ where }),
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
    const category = await prisma.restaurantCategory.findUnique({ where: { id: data.categoryId } });
    if (!category) {
      throw new Error('Category not found');
    }

    const item = await prisma.restaurantItem.create({
      data: {
        name: data.name,
        description: data.description || null,
        price: data.price,
        categoryId: data.categoryId,
        image: data.image || null,
        isAvailable: data.isAvailable !== undefined ? data.isAvailable : true,
        preparationTime: data.preparationTime || null,
      },
      include: {
        category: { select: { id: true, name: true } },
      },
    });

    return item;
  },

  async updateItem(id, data) {
    const item = await prisma.restaurantItem.findUnique({ where: { id } });
    if (!item) {
      throw new Error('Item not found');
    }

    const updated = await prisma.restaurantItem.update({
      where: { id },
      data,
      include: {
        category: { select: { id: true, name: true } },
      },
    });

    return updated;
  },

  async getOrders(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const { status, customerId, bookingId, startDate, endDate } = filters;

    const where = {};
    if (status) where.status = status;
    if (customerId) where.customerId = customerId;
    if (bookingId) where.bookingId = bookingId;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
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
              item: { select: { id: true, name: true } },
            },
          },
          customer: { include: { user: { select: { fullName: true, email: true } } } },
          booking: { select: { id: true, bookingNumber: true } },
        },
      }),
      prisma.restaurantOrder.count({ where }),
    ]);

    return {
      orders,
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

  async createOrder(data) {
    const items = data.items || [];
    if (items.length === 0) {
      throw new Error('Order must contain at least one item');
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const entry of items) {
      const item = await prisma.restaurantItem.findUnique({ where: { id: entry.itemId } });
      if (!item) {
        throw new Error(`Item not found: ${entry.itemId}`);
      }
      if (!item.isAvailable) {
        throw new Error(`Item is not available: ${item.name}`);
      }

      const quantity = entry.quantity || 1;
      const unitPrice = item.price;
      const total = quantity * unitPrice;
      totalAmount += total;

      orderItems.push({
        itemId: entry.itemId,
        quantity,
        unitPrice,
        total,
        notes: entry.notes || null,
      });
    }

    const order = await prisma.restaurantOrder.create({
      data: {
        orderNumber: generateOrderNumber(),
        bookingId: data.bookingId || null,
        tableNumber: data.tableNumber || null,
        customerId: data.customerId || null,
        status: 'PENDING',
        totalAmount,
        notes: data.notes || null,
        createdBy: data.createdBy || null,
        items: { create: orderItems },
      },
      include: {
        items: { include: { item: { select: { id: true, name: true } } } },
        customer: { include: { user: { select: { fullName: true } } } },
      },
    });

    return order;
  },

  async updateOrderStatus(id, status) {
    const order = await prisma.restaurantOrder.findUnique({ where: { id } });
    if (!order) {
      throw new Error('Order not found');
    }

    const updated = await prisma.restaurantOrder.update({
      where: { id },
      data: { status },
      include: {
        items: { include: { item: { select: { id: true, name: true } } } },
      },
    });

    return updated;
  },

  async getOrderById(id) {
    const order = await prisma.restaurantOrder.findUnique({
      where: { id },
      include: {
        items: { include: { item: true } },
        customer: { include: { user: { select: { id: true, fullName: true, email: true, phone: true } } } },
        booking: { select: { id: true, bookingNumber: true } },
        creator: { select: { id: true, fullName: true } },
      },
    });

    if (!order) {
      throw new Error('Order not found');
    }

    return order;
  },
};

export default restaurantService;
