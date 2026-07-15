import { prisma } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const roomService = {
  async getAll(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const { status, roomTypeId, branchId, floor, search } = filters;

    const where = {};
    if (status) where.status = status;
    if (roomTypeId) where.roomTypeId = roomTypeId;
    if (branchId) where.branchId = branchId;
    if (floor !== undefined) where.floor = parseInt(floor, 10);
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
            select: { id: true, name: true, basePrice: true, capacity: true, bedType: true },
          },
          images: { select: { id: true, url: true, isPrimary: true } },
        },
      }),
      prisma.room.count({ where }),
    ]);

    return {
      rooms,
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
    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        roomType: true,
        images: true,
        amenities: { include: { amenity: true } },
      },
    });

    if (!room) {
      throw new Error('Room not found');
    }

    return room;
  },

  async create(data) {
    const existing = await prisma.room.findFirst({
      where: {
        branchId: data.branchId,
        roomNumber: data.roomNumber,
      },
    });

    if (existing) {
      throw new Error('Room number already exists in this branch');
    }

    const room = await prisma.room.create({
      data: {
        roomNumber: data.roomNumber,
        roomTypeId: data.roomTypeId,
        branchId: data.branchId,
        floor: data.floor || null,
        status: data.status || 'AVAILABLE',
        description: data.description || null,
        maxCapacity: data.maxCapacity || null,
        bedType: data.bedType || null,
        roomSize: data.roomSize || null,
        smokingAllowed: data.smokingAllowed || false,
        discount: data.discount || 0,
        seasonalPrice: data.seasonalPrice || null,
        isActive: data.isActive !== undefined ? data.isActive : true,
      },
      include: {
        roomType: { select: { id: true, name: true, basePrice: true } },
      },
    });

    return room;
  },

  async update(id, data) {
    const room = await prisma.room.findUnique({ where: { id } });
    if (!room) {
      throw new Error('Room not found');
    }

    if (data.roomNumber && data.branchId) {
      const duplicate = await prisma.room.findFirst({
        where: {
          branchId: data.branchId,
          roomNumber: data.roomNumber,
          id: { not: id },
        },
      });
      if (duplicate) {
        throw new Error('Room number already exists in this branch');
      }
    }

    const updated = await prisma.room.update({
      where: { id },
      data,
      include: {
        roomType: { select: { id: true, name: true, basePrice: true } },
      },
    });

    return updated;
  },

  async remove(id) {
    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        bookings: {
          where: { status: { in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] } },
        },
      },
    });

    if (!room) {
      throw new Error('Room not found');
    }

    if (room.bookings.length > 0) {
      throw new Error('Cannot delete room with active bookings');
    }

    await prisma.room.delete({ where: { id } });
    return { message: 'Room deleted successfully' };
  },

  async getStats() {
    const [total, available, occupied, maintenance, reserved, cleaning] = await Promise.all([
      prisma.room.count({ where: { isActive: true } }),
      prisma.room.count({ where: { status: 'AVAILABLE', isActive: true } }),
      prisma.room.count({ where: { status: 'OCCUPIED', isActive: true } }),
      prisma.room.count({ where: { status: 'MAINTENANCE', isActive: true } }),
      prisma.room.count({ where: { status: 'RESERVED', isActive: true } }),
      prisma.room.count({ where: { status: 'CLEANING', isActive: true } }),
    ]);

    return {
      total,
      available,
      occupied,
      maintenance,
      reserved,
      cleaning,
      occupancyRate: total > 0 ? ((occupied / total) * 100).toFixed(2) : 0,
    };
  },

  async updateStatus(id, status) {
    const room = await prisma.room.findUnique({ where: { id } });
    if (!room) {
      throw new Error('Room not found');
    }

    const updated = await prisma.room.update({
      where: { id },
      data: { status },
    });

    return updated;
  },
};

export default roomService;
