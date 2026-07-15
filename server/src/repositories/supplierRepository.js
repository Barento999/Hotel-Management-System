import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const supplierRepository = {
  async findAll(pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;

      const [suppliers, total] = await Promise.all([
        prisma.supplier.findMany({
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
            _count: {
              select: { items: true, purchases: true },
            },
          },
        }),
        prisma.supplier.count(),
      ]);

      return {
        suppliers,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding suppliers: ${error.message}`);
    }
  },

  async findById(id) {
    try {
      return await prisma.supplier.findUnique({
        where: { id },
        include: {
          items: {
            select: {
              id: true,
              name: true,
              quantity: true,
              unit: true,
            },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error finding supplier by id: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.supplier.create({ data });
    } catch (error) {
      throw new Error(`Error creating supplier: ${error.message}`);
    }
  },

  async update(id, data) {
    try {
      return await prisma.supplier.update({ where: { id }, data });
    } catch (error) {
      throw new Error(`Error updating supplier: ${error.message}`);
    }
  },

  async delete(id) {
    try {
      return await prisma.supplier.delete({ where: { id } });
    } catch (error) {
      throw new Error(`Error deleting supplier: ${error.message}`);
    }
  },
};

export default supplierRepository;
