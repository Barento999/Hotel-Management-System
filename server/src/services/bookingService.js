import { prisma } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

function generateBookingNumber() {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `BK-${dateStr}-${random}`;
}

function calculateNights(checkInDate, checkOutDate) {
  const diff = new Date(checkOutDate) - new Date(checkInDate);
  return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export const bookingService = {
  async getAll(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const { status, branchId, customerId, roomId, checkInDate, checkOutDate, search } = filters;

    const where = {};
    if (status) where.status = status;
    if (branchId) where.branchId = branchId;
    if (customerId) where.customerId = customerId;
    if (roomId) where.roomId = roomId;
    if (checkInDate) {
      where.checkInDate = { gte: new Date(checkInDate) };
    }
    if (checkOutDate) {
      where.checkOutDate = { lte: new Date(checkOutDate) };
    }
    if (search) {
      where.OR = [
        { bookingNumber: { contains: search, mode: 'insensitive' } },
        { customer: { user: { fullName: { contains: search, mode: 'insensitive' } } } },
      ];
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          customer: { include: { user: { select: { id: true, fullName: true, email: true, phone: true } } } },
          room: { select: { id: true, roomNumber: true, status: true, roomType: { select: { name: true } } } },
          branch: { select: { id: true, name: true } },
        },
      }),
      prisma.booking.count({ where }),
    ]);

    return {
      bookings,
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
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        customer: { include: { user: true } },
        room: { include: { roomType: true, images: true } },
        branch: true,
        payments: true,
        invoices: { include: { items: true } },
      },
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    return booking;
  },

  async create(data) {
    const room = await prisma.room.findUnique({
      where: { id: data.roomId },
      include: { roomType: true },
    });
    if (!room) {
      throw new Error('Room not found');
    }

    if (room.status === 'MAINTENANCE') {
      throw new Error('Room is under maintenance');
    }

    const overlappingBooking = await prisma.booking.findFirst({
      where: {
        roomId: data.roomId,
        status: { in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
        OR: [
          {
            checkInDate: { lte: new Date(data.checkOutDate) },
            checkOutDate: { gte: new Date(data.checkInDate) },
          },
        ],
      },
    });

    if (overlappingBooking) {
      throw new Error('Room is not available for the selected dates');
    }

    const nights = calculateNights(data.checkInDate, data.checkOutDate);
    const nightlyRate = room.seasonalPrice || room.roomType.basePrice;
    const discount = data.discount || 0;
    const subtotal = nightlyRate * nights;
    const tax = subtotal * 0.1;
    const totalAmount = subtotal - discount + tax;

    const booking = await prisma.booking.create({
      data: {
        bookingNumber: generateBookingNumber(),
        customerId: data.customerId,
        roomId: data.roomId,
        branchId: data.branchId,
        checkInDate: new Date(data.checkInDate),
        checkOutDate: new Date(data.checkOutDate),
        status: 'PENDING',
        bookingType: data.bookingType || 'WALK_IN',
        totalAmount,
        discount,
        tax,
        notes: data.notes || null,
        createdBy: data.createdBy || null,
      },
      include: {
        customer: { include: { user: { select: { id: true, fullName: true, email: true } } } },
        room: { include: { roomType: { select: { name: true, basePrice: true } } } },
      },
    });

    if (data.bookingType !== 'ONLINE') {
      await prisma.room.update({
        where: { id: data.roomId },
        data: { status: 'RESERVED' },
      });
    }

    return booking;
  },

  async checkIn(id) {
    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.status !== 'PENDING' && booking.status !== 'CONFIRMED') {
      throw new Error('Booking cannot be checked in');
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: {
        status: 'CHECKED_IN',
        actualCheckIn: new Date(),
      },
    });

    await prisma.room.update({
      where: { id: booking.roomId },
      data: { status: 'OCCUPIED' },
    });

    return updated;
  },

  async checkOut(id) {
    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.status !== 'CHECKED_IN') {
      throw new Error('Booking cannot be checked out');
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: {
        status: 'CHECKED_OUT',
        actualCheckOut: new Date(),
      },
    });

    await prisma.room.update({
      where: { id: booking.roomId },
      data: { status: 'CLEANING' },
    });

    return updated;
  },

  async cancel(id) {
    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.status === 'CHECKED_OUT' || booking.status === 'CANCELLED') {
      throw new Error('Booking cannot be cancelled');
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });

    await prisma.room.update({
      where: { id: booking.roomId },
      data: { status: 'AVAILABLE' },
    });

    return updated;
  },

  async getStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [totalBookings, pending, confirmed, checkedIn, checkedOut, cancelled, todayCheckIns, todayCheckOuts] = await Promise.all([
      prisma.booking.count(),
      prisma.booking.count({ where: { status: 'PENDING' } }),
      prisma.booking.count({ where: { status: 'CONFIRMED' } }),
      prisma.booking.count({ where: { status: 'CHECKED_IN' } }),
      prisma.booking.count({ where: { status: 'CHECKED_OUT' } }),
      prisma.booking.count({ where: { status: 'CANCELLED' } }),
      prisma.booking.count({ where: { status: 'CHECKED_IN', checkInDate: { gte: today, lt: tomorrow } } }),
      prisma.booking.count({ where: { status: 'CHECKED_OUT', checkOutDate: { gte: today, lt: tomorrow } } }),
    ]);

    return {
      totalBookings,
      pending,
      confirmed,
      checkedIn,
      checkedOut,
      cancelled,
      todayCheckIns,
      todayCheckOuts,
    };
  },
};

export default bookingService;
