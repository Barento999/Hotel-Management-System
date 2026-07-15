import { prisma } from '../config/database.js';

export const roomTypeService = {
  async getAll(pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;

    const [roomTypes, total] = await Promise.all([
      prisma.roomType.findMany({
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          _count: { select: { rooms: true } },
        },
      }),
      prisma.roomType.count(),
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
      where: { id },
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
      where: { name: data.name },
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
        where: { name: data.name, id: { not: id } },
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
    const roomType = await prisma.roomType.findUnique({
      where: { id },
      include: { _count: { select: { rooms: true } } },
    });

    if (!roomType) {
      throw new Error('Room type not found');
    }

    if (roomType._count.rooms > 0) {
      throw new Error('Cannot delete room type with existing rooms');
    }

    await prisma.roomType.delete({ where: { id } });
    return { message: 'Room type deleted successfully' };
  },
};

export default roomTypeService;
