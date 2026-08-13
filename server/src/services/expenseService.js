import { prisma } from '../config/database.js';

export const expenseService = {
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

    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          branch: { select: { id: true, name: true } },
          recorder: { select: { id: true, fullName: true, email: true } },
        },
      }),
      prisma.expense.count({ where }),
    ]);

    return {
      expenses,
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
    const expense = await prisma.expense.create({
      data: {
        description: data.description,
        amount: data.amount,
        category: data.category,
        branchId: data.branchId,
        recordedBy: data.recordedBy || null,
        receiptUrl: data.receiptUrl || null,
        date: data.date ? new Date(data.date) : new Date(),
      },
      include: {
        branch: { select: { id: true, name: true } },
        recorder: { select: { id: true, fullName: true, email: true } },
      },
    });

    return expense;
  },

  async update(id, data) {
    const existing = await prisma.expense.findUnique({ where: { id } });
    if (!existing) {
      throw new Error('Expense not found');
    }

    const updateData = {};
    if (data.description !== undefined) updateData.description = data.description;
    if (data.amount !== undefined) updateData.amount = parseFloat(data.amount);
    if (data.category !== undefined) updateData.category = data.category;
    if (data.receiptUrl !== undefined) updateData.receiptUrl = data.receiptUrl;
    if (data.date) updateData.date = new Date(data.date);

    const expense = await prisma.expense.update({
      where: { id },
      data: updateData,
      include: {
        branch: { select: { id: true, name: true } },
        recorder: { select: { id: true, fullName: true, email: true } },
      },
    });

    return expense;
  },

  async remove(id) {
    const existing = await prisma.expense.findUnique({ where: { id } });
    if (!existing) {
      throw new Error('Expense not found');
    }

    await prisma.expense.delete({ where: { id } });
    return { message: 'Expense deleted successfully' };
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

    const [totalExpenses, totalAmount, byCategory, byMonth] = await Promise.all([
      prisma.expense.count({ where }),
      prisma.expense.aggregate({ where, _sum: { amount: true } }),
      prisma.expense.groupBy({
        by: ['category'],
        where,
        _sum: { amount: true },
        _count: { id: true },
        orderBy: { _sum: { amount: 'desc' } },
      }),
      prisma.expense.groupBy({
        by: ['date'],
        where,
        _sum: { amount: true },
        orderBy: { date: 'asc' },
      }),
    ]);

    return {
      totalExpenses,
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

export default expenseService;
