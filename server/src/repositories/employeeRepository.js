import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const employeeRepository = {
  async findAll(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
      const { departmentId, branchId, isActive, search } = filters;

      const where = {};
      if (departmentId) where.departmentId = departmentId;
      if (branchId) where.branchId = branchId;
      if (isActive !== undefined) where.isActive = isActive;
      if (search) {
        where.OR = [
          { employeeId: { contains: search, mode: 'insensitive' } },
          { position: { contains: search, mode: 'insensitive' } },
          { user: { fullName: { contains: search, mode: 'insensitive' } } },
          { user: { email: { contains: search, mode: 'insensitive' } } },
        ];
      }

      const [employees, total] = await Promise.all([
        prisma.employee.findMany({
          where,
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
            department: {
              select: {
                id: true,
                name: true,
              },
            },
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
                phone: true,
                avatar: true,
              },
            },
          },
        }),
        prisma.employee.count({ where }),
      ]);

      return {
        employees,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding employees: ${error.message}`);
    }
  },

  async findById(id) {
    try {
      return await prisma.employee.findUnique({
        where: { id },
        include: {
          department: true,
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
              avatar: true,
              role: true,
            },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error finding employee by id: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.employee.create({
        data,
        include: {
          department: true,
          user: true,
        },
      });
    } catch (error) {
      throw new Error(`Error creating employee: ${error.message}`);
    }
  },

  async update(id, data) {
    try {
      return await prisma.employee.update({
        where: { id },
        data,
        include: {
          department: true,
          user: true,
        },
      });
    } catch (error) {
      throw new Error(`Error updating employee: ${error.message}`);
    }
  },

  async delete(id) {
    try {
      return await prisma.employee.delete({ where: { id } });
    } catch (error) {
      throw new Error(`Error deleting employee: ${error.message}`);
    }
  },
};

export default employeeRepository;
