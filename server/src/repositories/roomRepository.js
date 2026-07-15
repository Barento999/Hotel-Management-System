import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const roomRepository = {
  async findAll(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
      const { branchId, roomTypeId, status, floor, search } = filters;

      const where = {};
      if (branchId) where.branchId = branchId;
      if (roomTypeId) where.roomTypeId = roomTypeId;
      if (status) where.status = status;
      if (floor !== undefined) where.floor = floor;
      if (search) {
        where.OR = [
          { roomNumber: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }

      const [rooms, total] = await Promise.all([
        prisma.room.findMany({
          where,
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
            roomType: {
              select: {
                id: true,
                name: true,
                basePrice: true,
                capacity: true,
                bedType: true,
              },
            },
          },
        }),
        prisma.room.count({ where }),
      ]);

      return {
        rooms,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding rooms: ${error.message}`);
    }
  },

  async findById(id) {
    try {
      return await prisma.room.findUnique({
        where: { id },
        include: {
          roomType: true,
          images: true,
        },
      });
    } catch (error) {
      throw new Error(`Error finding room by id: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.room.create({ data });
    } catch (error) {
      throw new Error(`Error creating room: ${error.message}`);
    }
  },

  async update(id, data) {
    try {
      return await prisma.room.update({ where: { id }, data });
    } catch (error) {
      throw new Error(`Error updating room: ${error.message}`);
    }
  },

  async delete(id) {
    try {
      return await prisma.room.delete({ where: { id } });
    } catch (error) {
      throw new Error(`Error deleting room: ${error.message}`);
    }
  },

  async getStats(branchId) {
    try {
      const where = branchId ? { branchId } : {};

      const [statusCounts, typeCounts, total] = await Promise.all([
        prisma.room.groupBy({
          by: ['status'],
          where,
          _count: { id: true },
        }),
        prisma.roomType.findMany({
          select: {
            id: true,
            name: true,
            _count: {
              select: { rooms: true },
            },
          },
        }),
        prisma.room.count({ where }),
      ]);

      const byStatus = statusCounts.reduce((acc, item) => {
        acc[item.status] = item._count.id;
        return acc;
      }, {});

      const byType = typeCounts.map((item) => ({
        id: item.id,
        name: item.name,
        count: item._count.rooms,
      }));

      return { total, byStatus, byType };
    } catch (error) {
      throw new Error(`Error getting room stats: ${error.message}`);
    }
  },

  async findByNumber(roomNumber, branchId) {
    try {
      return await prisma.room.findFirst({
        where: { roomNumber, branchId },
      });
    } catch (error) {
      throw new Error(`Error finding room by number: ${error.message}`);
    }
  },

  async updateStatus(id, status) {
    try {
      return await prisma.room.update({
        where: { id },
        data: { status },
      });
    } catch (error) {
      throw new Error(`Error updating room status: ${error.message}`);
    }
  },
};

export default roomRepository;
