import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const notificationRepository = {
  async findAll(userId, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;

      const where = { userId };

      const [notifications, total] = await Promise.all([
        prisma.notification.findMany({
          where,
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
        }),
        prisma.notification.count({ where }),
      ]);

      return {
        notifications,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding notifications: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.notification.create({ data });
    } catch (error) {
      throw new Error(`Error creating notification: ${error.message}`);
    }
  },

  async markAsRead(id) {
    try {
      return await prisma.notification.update({
        where: { id },
        data: { isRead: true },
      });
    } catch (error) {
      throw new Error(`Error marking notification as read: ${error.message}`);
    }
  },

  async markAllAsRead(userId) {
    try {
      return await prisma.notification.updateMany({
        where: {
          userId,
          isRead: false,
        },
        data: { isRead: true },
      });
    } catch (error) {
      throw new Error(`Error marking all notifications as read: ${error.message}`);
    }
  },

  async getUnreadCount(userId) {
    try {
      const count = await prisma.notification.count({
        where: {
          userId,
          isRead: false,
        },
      });

      return { count };
    } catch (error) {
      throw new Error(`Error getting unread notification count: ${error.message}`);
    }
  },
};

export default notificationRepository;
