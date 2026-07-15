import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const payrollRepository = {
  async findAll(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
      const { employeeId, status, month, year } = filters;

      const where = {};
      if (employeeId) where.employeeId = employeeId;
      if (status) where.status = status;
      if (month) where.month = parseInt(month, 10);
      if (year) where.year = parseInt(year, 10);

      const [payrolls, total] = await Promise.all([
        prisma.payroll.findMany({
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
                salary: true,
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
        prisma.payroll.count({ where }),
      ]);

      return {
        payrolls,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding payroll records: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.payroll.create({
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
      throw new Error(`Error creating payroll record: ${error.message}`);
    }
  },

  async update(id, data) {
    try {
      return await prisma.payroll.update({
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
      throw new Error(`Error updating payroll record: ${error.message}`);
    }
  },

  async findByEmployeeAndMonth(employeeId, month, year) {
    try {
      return await prisma.payroll.findUnique({
        where: {
          employeeId_month_year: {
            employeeId,
            month: parseInt(month, 10),
            year: parseInt(year, 10),
          },
        },
        include: {
          employee: {
            select: {
              employeeId: true,
              position: true,
              salary: true,
              user: {
                select: { fullName: true },
              },
            },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error finding payroll by employee and month: ${error.message}`);
    }
  },
};

export default payrollRepository;
