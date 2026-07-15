import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const attendanceRepository = {
  async findAll(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'date', sortOrder = 'desc' } = pagination;
      const { employeeId, status, startDate, endDate } = filters;

      const where = {};
      if (employeeId) where.employeeId = employeeId;
      if (status) where.status = status;
      if (startDate || endDate) {
        where.date = {};
        if (startDate) where.date.gte = new Date(startDate);
        if (endDate) where.date.lte = new Date(endDate);
      }

      const [attendance, total] = await Promise.all([
        prisma.attendance.findMany({
          where,
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
            employee: {
              select: {
                id: true,
                employeeId: true,
                position: true,
                user: {
                  select: {
                    fullName: true,
                    email: true,
                    avatar: true,
                  },
                },
              },
            },
          },
        }),
        prisma.attendance.count({ where }),
      ]);

      return {
        attendance,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding attendance records: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.attendance.create({
        data,
        include: {
          employee: {
            select: {
              employeeId: true,
              user: {
                select: { fullName: true },
              },
            },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error creating attendance record: ${error.message}`);
    }
  },

  async update(id, data) {
    try {
      return await prisma.attendance.update({
        where: { id },
        data,
        include: {
          employee: {
            select: {
              employeeId: true,
              user: {
                select: { fullName: true },
              },
            },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error updating attendance record: ${error.message}`);
    }
  },

  async findByEmployeeAndDate(employeeId, date) {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      return await prisma.attendance.findFirst({
        where: {
          employeeId,
          date: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
      });
    } catch (error) {
      throw new Error(`Error finding attendance by employee and date: ${error.message}`);
    }
  },
};

export default attendanceRepository;
