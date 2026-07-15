import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const userRepository = {
  async findByEmail(email) {
    try {
      return await prisma.user.findUnique({ where: { email } });
    } catch (error) {
      throw new Error(`Error finding user by email: ${error.message}`);
    }
  },

  async findById(id) {
    try {
      return await prisma.user.findUnique({ where: { id } });
    } catch (error) {
      throw new Error(`Error finding user by id: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.user.create({ data });
    } catch (error) {
      throw new Error(`Error creating user: ${error.message}`);
    }
  },

  async update(id, data) {
    try {
      return await prisma.user.update({ where: { id }, data });
    } catch (error) {
      throw new Error(`Error updating user: ${error.message}`);
    }
  },

  async delete(id) {
    try {
      return await prisma.user.delete({ where: { id } });
    } catch (error) {
      throw new Error(`Error deleting user: ${error.message}`);
    }
  },

  async findAll(where = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          select: {
            id: true,
            email: true,
            fullName: true,
            phone: true,
            avatar: true,
            role: true,
            isEmailVerified: true,
            createdAt: true,
            updatedAt: true,
          },
        }),
        prisma.user.count({ where }),
      ]);

      return {
        users,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding users: ${error.message}`);
    }
  },

  async updateRefreshToken(id, refreshToken) {
    try {
      return await prisma.user.update({
        where: { id },
        data: { refreshToken },
      });
    } catch (error) {
      throw new Error(`Error updating refresh token: ${error.message}`);
    }
  },

  async findByRefreshToken(refreshToken) {
    try {
      return await prisma.user.findFirst({ where: { refreshToken } });
    } catch (error) {
      throw new Error(`Error finding user by refresh token: ${error.message}`);
    }
  },
};

export default userRepository;
