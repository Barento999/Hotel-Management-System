import { prisma } from '../config/database.js';

export const revenueService = {
  async getAll(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const { category, branchId, recordedBy, startDate, endDate, search } = filters;

    const where = {};
    if (category) where.category = category;
    if (branchId) where.branchId = branchId;
    if (recordedBy) where.recordedBy = recordedBy;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }
    if (search) {
      where.OR = [
        { description: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [revenues, total] = await Promise.all([
      prisma.revenue.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          branch: { select: { id: true, name: true } },
          recorder: { select: { id: true, fullName: true, email: true } },
        },
      }),
      prisma.revenue.count({ where }),
    ]);

    return {
      revenues,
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

  async create(data) {
    const revenue = await prisma.revenue.create({
      data: {
        description: data.description,
        amount: data.amount,
        category: data.category,
        branchId: data.branchId,
        recordedBy: data.recordedBy || null,
        date: data.date ? new Date(data.date) : new Date(),
      },
      include: {
        branch: { select: { id: true, name: true } },
        recorder: { select: { id: true, fullName: true, email: true } },
      },
    });

    return revenue;
  },

  async update(id, data) {
    const existing = await prisma.revenue.findUnique({ where: { id } });
    if (!existing) {
      throw new Error('Revenue not found');
    }

    const updateData = {};
    if (data.description !== undefined) updateData.description = data.description;
    if (data.amount !== undefined) updateData.amount = parseFloat(data.amount);
    if (data.category !== undefined) updateData.category = data.category;
    if (data.date) updateData.date = new Date(data.date);

    const revenue = await prisma.revenue.update({
      where: { id },
      data: updateData,
      include: {
        branch: { select: { id: true, name: true } },
        recorder: { select: { id: true, fullName: true, email: true } },
      },
    });

    return revenue;
  },

  async remove(id) {
    const existing = await prisma.revenue.findUnique({ where: { id } });
    if (!existing) {
      throw new Error('Revenue not found');
    }

    await prisma.revenue.delete({ where: { id } });
    return { message: 'Revenue deleted successfully' };
  },

  async getStats(filters = {}) {
    const { startDate, endDate, branchId, category } = filters;

    const where = {};
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }
    if (branchId) where.branchId = branchId;
    if (category) where.category = category;

    const [totalRevenues, totalAmount, byCategory, byMonth] = await Promise.all([
      prisma.revenue.count({ where }),
      prisma.revenue.aggregate({ where, _sum: { amount: true } }),
      prisma.revenue.groupBy({
        by: ['category'],
        where,
        _sum: { amount: true },
        _count: { id: true },
        orderBy: { _sum: { amount: 'desc' } },
      }),
      prisma.revenue.groupBy({
        by: ['date'],
        where,
        _sum: { amount: true },
        orderBy: { date: 'asc' },
      }),
    ]);

    return {
      totalRevenues,
      totalAmount: totalAmount._sum.amount || 0,
      byCategory: byCategory.map((item) => ({
        category: item.category,
        amount: item._sum.amount,
        count: item._count.id,
      })),
      byMonth: byMonth.map((item) => ({
        date: item.date,
        amount: item._sum.amount,
      })),
    };
  },
};

export default revenueService;
