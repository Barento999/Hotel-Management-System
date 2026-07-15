import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const paymentRepository = {
  async findAll(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
      const { status, paymentMethod, bookingId, search } = filters;

      const where = {};
      if (status) where.status = status;
      if (paymentMethod) where.paymentMethod = paymentMethod;
      if (bookingId) where.bookingId = bookingId;
      if (search) {
        where.OR = [
          { paymentNumber: { contains: search, mode: 'insensitive' } },
          { reference: { contains: search, mode: 'insensitive' } },
          { booking: { bookingNumber: { contains: search, mode: 'insensitive' } } },
        ];
      }

      const [payments, total] = await Promise.all([
        prisma.payment.findMany({
          where,
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
            booking: {
              select: {
                id: true,
                bookingNumber: true,
                totalAmount: true,
              },
            },
            processor: {
              select: {
                id: true,
                fullName: true,
              },
            },
          },
        }),
        prisma.payment.count({ where }),
      ]);

      return {
        payments,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding payments: ${error.message}`);
    }
  },

  async findById(id) {
    try {
      return await prisma.payment.findUnique({
        where: { id },
        include: {
          booking: {
            include: {
              customer: {
                include: {
                  user: {
                    select: { fullName: true, email: true },
                  },
                },
              },
              room: {
                select: { roomNumber: true },
              },
            },
          },
          processor: {
            select: {
              id: true,
              fullName: true,
            },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error finding payment by id: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.payment.create({
        data,
        include: {
          booking: true,
        },
      });
    } catch (error) {
      throw new Error(`Error creating payment: ${error.message}`);
    }
  },

  async getStats(branchId) {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const bookingWhere = branchId ? { branchId } : {};

      const [totalResult, todayResult, byMethod] = await Promise.all([
        prisma.payment.aggregate({
          where: {
            status: 'COMPLETED',
            ...(branchId ? { booking: bookingWhere } : {}),
          },
          _sum: { amount: true },
        }),
        prisma.payment.aggregate({
          where: {
            status: 'COMPLETED',
            createdAt: { gte: today, lt: tomorrow },
            ...(branchId ? { booking: bookingWhere } : {}),
          },
          _sum: { amount: true },
        }),
        prisma.payment.groupBy({
          by: ['paymentMethod'],
          where: {
            status: 'COMPLETED',
            ...(branchId ? { booking: bookingWhere } : {}),
          },
          _sum: { amount: true },
          _count: { id: true },
        }),
      ]);

      return {
        total: totalResult._sum.amount || 0,
        today: todayResult._sum.amount || 0,
        byMethod: byMethod.map((item) => ({
          method: item.paymentMethod,
          amount: item._sum.amount || 0,
          count: item._count.id,
        })),
      };
    } catch (error) {
      throw new Error(`Error getting payment stats: ${error.message}`);
    }
  },

  async findByBookingId(bookingId) {
    try {
      return await prisma.payment.findMany({
        where: { bookingId },
        orderBy: { createdAt: 'desc' },
        include: {
          processor: {
            select: { id: true, fullName: true },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error finding payments by booking: ${error.message}`);
    }
  },
};

export default paymentRepository;
