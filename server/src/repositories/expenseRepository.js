import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const expenseRepository = {
  async findAll(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
      const { branchId, category, startDate, endDate, search } = filters;

      const where = {};
      if (branchId) where.branchId = branchId;
      if (category) where.category = category;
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
            branch: {
              select: { id: true, name: true },
            },
            recorder: {
              select: { id: true, fullName: true },
            },
          },
        }),
        prisma.expense.count({ where }),
      ]);

      return {
        expenses,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding expenses: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.expense.create({
        data,
        include: {
          branch: {
            select: { name: true },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error creating expense: ${error.message}`);
    }
  },

  async getStats(filters = {}) {
    try {
      const { branchId, startDate, endDate } = filters;

      const where = {};
      if (branchId) where.branchId = branchId;
      if (startDate || endDate) {
        where.date = {};
        if (startDate) where.date.gte = new Date(startDate);
        if (endDate) where.date.lte = new Date(endDate);
      }

      const [totalResult, byCategory] = await Promise.all([
        prisma.expense.aggregate({
          where,
          _sum: { amount: true },
          _count: { id: true },
        }),
        prisma.expense.groupBy({
          by: ['category'],
          where,
          _sum: { amount: true },
          _count: { id: true },
        }),
      ]);

      return {
        total: totalResult._sum.amount || 0,
        count: totalResult._count.id,
        byCategory: byCategory.map((item) => ({
          category: item.category,
          amount: item._sum.amount || 0,
          count: item._count.id,
        })),
      };
    } catch (error) {
      throw new Error(`Error getting expense stats: ${error.message}`);
    }
  },
};

export default expenseRepository;
