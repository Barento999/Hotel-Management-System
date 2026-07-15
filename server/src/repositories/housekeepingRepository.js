import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const housekeepingRepository = {
  async findAll(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
      const { status, type, priority, assignedTo, roomId } = filters;

      const where = {};
      if (status) where.status = status;
      if (type) where.type = type;
      if (priority) where.priority = priority;
      if (assignedTo) where.assignedTo = assignedTo;
      if (roomId) where.roomId = roomId;

      const [tasks, total] = await Promise.all([
        prisma.housekeeping.findMany({
          where,
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
            room: {
              select: {
                id: true,
                roomNumber: true,
                floor: true,
                status: true,
              },
            },
            assignee: {
              select: {
                id: true,
                fullName: true,
              },
            },
          },
        }),
        prisma.housekeeping.count({ where }),
      ]);

      return {
        tasks,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding housekeeping tasks: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.housekeeping.create({
        data,
        include: {
          room: {
            select: { roomNumber: true },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error creating housekeeping task: ${error.message}`);
    }
  },

  async update(id, data) {
    try {
      return await prisma.housekeeping.update({
        where: { id },
        data,
        include: {
          room: {
            select: { roomNumber: true },
          },
          assignee: {
            select: { fullName: true },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error updating housekeeping task: ${error.message}`);
    }
  },

  async getStats() {
    try {
      const counts = await prisma.housekeeping.groupBy({
        by: ['status'],
        _count: { id: true },
      });

      const result = counts.reduce((acc, item) => {
        acc[item.status] = item._count.id;
        return acc;
      }, {});

      return {
        pending: result.PENDING || 0,
        inProgress: result.IN_PROGRESS || 0,
        completed: result.COMPLETED || 0,
      };
    } catch (error) {
      throw new Error(`Error getting housekeeping stats: ${error.message}`);
    }
  },
};

export default housekeepingRepository;
