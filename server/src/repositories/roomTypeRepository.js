import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const roomTypeRepository = {
  async findAll(pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;

      const [roomTypes, total] = await Promise.all([
        prisma.roomType.findMany({
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
            _count: {
              select: { rooms: true },
            },
          },
        }),
        prisma.roomType.count(),
      ]);

      return {
        roomTypes,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding room types: ${error.message}`);
    }
  },

  async findById(id) {
    try {
      return await prisma.roomType.findUnique({ where: { id } });
    } catch (error) {
      throw new Error(`Error finding room type by id: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.roomType.create({ data });
    } catch (error) {
      throw new Error(`Error creating room type: ${error.message}`);
    }
  },

  async update(id, data) {
    try {
      return await prisma.roomType.update({ where: { id }, data });
    } catch (error) {
      throw new Error(`Error updating room type: ${error.message}`);
    }
  },

  async delete(id) {
    try {
      return await prisma.roomType.delete({ where: { id } });
    } catch (error) {
      throw new Error(`Error deleting room type: ${error.message}`);
    }
  },
};

export default roomTypeRepository;
