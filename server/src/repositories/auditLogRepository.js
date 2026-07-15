import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const auditLogRepository = {
  async create(data) {
    try {
      return await prisma.auditLog.create({
        data,
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              role: true,
            },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error creating audit log: ${error.message}`);
    }
  },

  async findAll(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
      const { userId, entity, entityId, startDate, endDate } = filters;

      const where = {};
      if (userId) where.userId = userId;
      if (entity) where.entity = entity;
      if (entityId) where.entityId = entityId;
      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) where.createdAt.gte = new Date(startDate);
        if (endDate) where.createdAt.lte = new Date(endDate);
      }

      const [logs, total] = await Promise.all([
        prisma.auditLog.findMany({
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
                role: true,
              },
            },
          },
        }),
        prisma.auditLog.count({ where }),
      ]);

      return {
        logs,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding audit logs: ${error.message}`);
    }
  },
};

export default auditLogRepository;
