import { prisma } from '../config/database.js';

export const roomTypeService = {
  async getAll(pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;

    const where = { isActive: true };

    const [roomTypes, total] = await Promise.all([
      prisma.roomType.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          _count: { select: { rooms: true } },
        },
      }),
      prisma.roomType.count({ where }),
    ]);

    return {
      roomTypes,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    };
  },

  async getById(id) {
    const roomType = await prisma.roomType.findUnique({
      where: { id, isActive: true },
      include: {
        rooms: {
          select: { id: true, roomNumber: true, status: true },
          where: { isActive: true },
        },
      },
    });

    if (!roomType) {
      throw new Error('Room type not found');
    }

    return roomType;
  },

  async create(data) {
    const existing = await prisma.roomType.findFirst({
      where: { name: data.name, isActive: true },
    });

    if (existing) {
      throw new Error('Room type name already exists');
    }

    const roomType = await prisma.roomType.create({
      data: {
        name: data.name,
        description: data.description || null,
        basePrice: data.basePrice,
        capacity: data.capacity,
        bedType: data.bedType || null,
        roomSize: data.roomSize || null,
        amenities: data.amenities || null,
        isActive: data.isActive !== undefined ? data.isActive : true,
      },
    });

    return roomType;
  },

  async update(id, data) {
    const roomType = await prisma.roomType.findUnique({ where: { id } });
    if (!roomType) {
      throw new Error('Room type not found');
    }

    if (data.name && data.name !== roomType.name) {
      const duplicate = await prisma.roomType.findFirst({
        where: { name: data.name, id: { not: id }, isActive: true },
      });
      if (duplicate) {
        throw new Error('Room type name already exists');
      }
    }

    const updated = await prisma.roomType.update({
      where: { id },
      data,
    });

    return updated;
  },

  async delete(id) {
    const roomType = await prisma.roomType.findUnique({ where: { id } });

    if (!roomType) {
      throw new Error('Room type not found');
    }

    await prisma.roomType.update({ where: { id }, data: { isActive: false } });
    return { message: 'Room type deleted successfully' };
  },
};

export default roomTypeService;
