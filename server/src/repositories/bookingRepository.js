import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const bookingRepository = {
  async findAll(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
      const { status, branchId, customerId, checkInDate, checkOutDate, search } = filters;

      const where = {};
      if (status) where.status = status;
      if (branchId) where.branchId = branchId;
      if (customerId) where.customerId = customerId;
      if (checkInDate) {
        where.checkInDate = { gte: new Date(checkInDate) };
      }
      if (checkOutDate) {
        where.checkOutDate = { lte: new Date(checkOutDate) };
      }
      if (search) {
        where.OR = [
          { bookingNumber: { contains: search, mode: 'insensitive' } },
          { customer: { email: { contains: search, mode: 'insensitive' } } },
          { customer: { phone: { contains: search, mode: 'insensitive' } } },
          { room: { roomNumber: { contains: search, mode: 'insensitive' } } },
        ];
      }

      const [bookings, total] = await Promise.all([
        prisma.booking.findMany({
          where,
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
            customer: {
              select: {
                id: true,
                email: true,
                phone: true,
                user: {
                  select: { fullName: true },
                },
              },
            },
            room: {
              select: {
                id: true,
                roomNumber: true,
                roomType: {
                  select: { name: true, basePrice: true },
                },
              },
            },
          },
        }),
        prisma.booking.count({ where }),
      ]);

      return {
        bookings,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding bookings: ${error.message}`);
    }
  },

  async findById(id) {
    try {
      return await prisma.booking.findUnique({
        where: { id },
        include: {
          customer: {
            include: {
              user: {
                select: { fullName: true, email: true, phone: true },
              },
            },
          },
          room: {
            include: {
              roomType: true,
            },
          },
          payments: true,
        },
      });
    } catch (error) {
      throw new Error(`Error finding booking by id: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.booking.create({
        data,
        include: {
          customer: true,
          room: true,
        },
      });
    } catch (error) {
      throw new Error(`Error creating booking: ${error.message}`);
    }
  },

  async update(id, data) {
    try {
      return await prisma.booking.update({
        where: { id },
        data,
        include: {
          customer: true,
          room: true,
        },
      });
    } catch (error) {
      throw new Error(`Error updating booking: ${error.message}`);
    }
  },

  async getStats(branchId) {
    try {
      const where = branchId ? { branchId } : {};
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);

      const [statusCounts, todayCheckIns, todayCheckOuts, monthlyRevenue, total] = await Promise.all([
        prisma.booking.groupBy({
          by: ['status'],
          where,
          _count: { id: true },
        }),
        prisma.booking.count({
          where: {
            ...where,
            actualCheckIn: {
              gte: today,
              lt: tomorrow,
            },
          },
        }),
        prisma.booking.count({
          where: {
            ...where,
            actualCheckOut: {
              gte: today,
              lt: tomorrow,
            },
          },
        }),
        prisma.booking.aggregate({
          where: {
            ...where,
            status: { in: ['CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT'] },
            createdAt: {
              gte: firstDayOfMonth,
              lte: lastDayOfMonth,
            },
          },
          _sum: { totalAmount: true },
        }),
        prisma.booking.count({ where }),
      ]);

      const byStatus = statusCounts.reduce((acc, item) => {
        acc[item.status] = item._count.id;
        return acc;
      }, {});

      return {
        total,
        byStatus,
        todayCheckIns,
        todayCheckOuts,
        monthlyRevenue: monthlyRevenue._sum.totalAmount || 0,
      };
    } catch (error) {
      throw new Error(`Error getting booking stats: ${error.message}`);
    }
  },

  async findByRoomAndDates(roomId, checkIn, checkOut, excludeId = null) {
    try {
      const where = {
        roomId,
        status: { in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
        OR: [
          {
            checkInDate: { lte: new Date(checkOut) },
            checkOutDate: { gte: new Date(checkIn) },
          },
        ],
      };

      if (excludeId) {
        where.id = { not: excludeId };
      }

      return await prisma.booking.findFirst({ where });
    } catch (error) {
      throw new Error(`Error finding booking by room and dates: ${error.message}`);
    }
  },

  async countByStatus() {
    try {
      const counts = await prisma.booking.groupBy({
        by: ['status'],
        _count: { id: true },
      });

      return counts.reduce((acc, item) => {
        acc[item.status] = item._count.id;
        return acc;
      }, {});
    } catch (error) {
      throw new Error(`Error counting bookings by status: ${error.message}`);
    }
  },
};

export default bookingRepository;
