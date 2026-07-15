import { prisma } from '../config/database.js';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import env from '../config/environment.js';

export const customerService = {
  async getAllCustomers(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const { search, isVip, isBlacklisted } = filters;

    const where = {};
    if (isVip !== undefined) where.isVip = isVip === 'true' || isVip === true;
    if (isBlacklisted !== undefined) where.isBlacklisted = isBlacklisted === 'true' || isBlacklisted === true;
    if (search) {
      where.OR = [
        { user: { fullName: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
        { passport: { contains: search, mode: 'insensitive' } },
        { nationalId: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          user: { select: { id: true, email: true, fullName: true, phone: true, avatar: true, role: true, isEmailVerified: true } },
          _count: { select: { bookings: true, invoices: true } },
        },
      }),
      prisma.customer.count({ where }),
    ]);

    return {
      customers,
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

  async getCustomerById(id) {
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, fullName: true, phone: true, avatar: true, role: true, isEmailVerified: true } },
        bookings: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            room: { select: { roomNumber: true, roomType: { select: { name: true } } } },
          },
        },
        invoices: { orderBy: { createdAt: 'desc' }, take: 10 },
      },
    });

    if (!customer) {
      throw new Error('Customer not found');
    }

    return customer;
  },

  async createCustomer(data) {
    const hashedPassword = await bcrypt.hash(data.password || 'customer123', env.BCRYPT_SALT_ROUNDS);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        fullName: data.fullName,
        phone: data.phone || null,
        role: 'CUSTOMER',
      },
    });

    const customer = await prisma.customer.create({
      data: {
        userId: user.id,
        passport: data.passport || null,
        nationalId: data.nationalId || null,
        phone: data.phone || null,
        email: data.email,
        address: data.address || null,
        country: data.country || null,
        emergencyContact: data.emergencyContact || null,
        emergencyPhone: data.emergencyPhone || null,
        loyaltyPoints: data.loyaltyPoints || 0,
        isVip: data.isVip || false,
        isBlacklisted: data.isBlacklisted || false,
      },
      include: {
        user: { select: { id: true, email: true, fullName: true, phone: true, avatar: true } },
      },
    });

    return customer;
  },

  async updateCustomer(id, data) {
    const customer = await prisma.customer.findUnique({ where: { id } });
    if (!customer) {
      throw new Error('Customer not found');
    }

    const customerData = {};
    const userData = {};

    const customerFields = ['passport', 'nationalId', 'phone', 'email', 'address', 'country', 'emergencyContact', 'emergencyPhone', 'loyaltyPoints', 'isVip', 'isBlacklisted'];
    for (const field of customerFields) {
      if (data[field] !== undefined) {
        customerData[field] = data[field];
      }
    }

    if (data.fullName !== undefined) userData.fullName = data.fullName;
    if (data.phone !== undefined) userData.phone = data.phone;

    const [updatedCustomer] = await prisma.$transaction([
      prisma.customer.update({ where: { id }, data: customerData }),
      prisma.user.update({ where: { id: customer.userId }, data: userData }),
    ]);

    return prisma.customer.findUnique({
      where: { id },
      include: { user: { select: { id: true, email: true, fullName: true, phone: true, avatar: true } } },
    });
  },

  async deleteCustomer(id) {
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        _count: { select: { bookings: true } },
      },
    });

    if (!customer) {
      throw new Error('Customer not found');
    }

    if (customer._count.bookings > 0) {
      throw new Error('Cannot delete customer with existing bookings');
    }

    await prisma.customer.delete({ where: { id } });
    await prisma.user.delete({ where: { id: customer.userId } });

    return { message: 'Customer deleted successfully' };
  },

  async getCustomerBookings(customerId) {
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      throw new Error('Customer not found');
    }

    const bookings = await prisma.booking.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
      include: {
        room: { select: { roomNumber: true, roomType: { select: { name: true } } } },
        payments: true,
      },
    });

    return bookings;
  },
};

export default customerService;
