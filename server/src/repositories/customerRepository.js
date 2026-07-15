import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const customerRepository = {
  async findAll(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
      const { search, isVip, isBlacklisted } = filters;

      const where = {};
      if (isVip !== undefined) where.isVip = isVip;
      if (isBlacklisted !== undefined) where.isBlacklisted = isBlacklisted;
      if (search) {
        where.OR = [
          { email: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } },
          { passport: { contains: search, mode: 'insensitive' } },
          { nationalId: { contains: search, mode: 'insensitive' } },
          { user: { fullName: { contains: search, mode: 'insensitive' } } },
        ];
      }

      const [customers, total] = await Promise.all([
        prisma.customer.findMany({
          where,
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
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
        prisma.customer.count({ where }),
      ]);

      return {
        customers,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding customers: ${error.message}`);
    }
  },

  async findById(id) {
    try {
      return await prisma.customer.findUnique({
        where: { id },
        include: {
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
          bookings: {
            orderBy: { createdAt: 'desc' },
            include: {
              room: {
                select: { roomNumber: true },
              },
            },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error finding customer by id: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.customer.create({
        data,
        include: { user: true },
      });
    } catch (error) {
      throw new Error(`Error creating customer: ${error.message}`);
    }
  },

  async update(id, data) {
    try {
      return await prisma.customer.update({
        where: { id },
        data,
        include: { user: true },
      });
    } catch (error) {
      throw new Error(`Error updating customer: ${error.message}`);
    }
  },

  async delete(id) {
    try {
      return await prisma.customer.delete({ where: { id } });
    } catch (error) {
      throw new Error(`Error deleting customer: ${error.message}`);
    }
  },

  async findByEmail(email) {
    try {
      return await prisma.customer.findFirst({
        where: { email },
        include: { user: true },
      });
    } catch (error) {
      throw new Error(`Error finding customer by email: ${error.message}`);
    }
  },

  async findByPhone(phone) {
    try {
      return await prisma.customer.findFirst({
        where: { phone },
        include: { user: true },
      });
    } catch (error) {
      throw new Error(`Error finding customer by phone: ${error.message}`);
    }
  },
};

export default customerRepository;
