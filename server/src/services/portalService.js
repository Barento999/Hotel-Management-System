import { prisma } from '../config/database.js';

const USER_SELECT = { id: true, email: true, fullName: true, phone: true, avatar: true };

export const portalService = {
  async getProfile(userId) {
    const customer = await prisma.customer.findUnique({
      where: { userId, isActive: true },
      include: { user: { select: USER_SELECT } },
    });

    if (!customer) {
      throw new Error('Customer account not found');
    }

    return customer;
  },

  async getMyBookings(userId) {
    const customer = await prisma.customer.findUnique({
      where: { userId, isActive: true },
      select: { id: true },
    });

    if (!customer) {
      throw new Error('Customer account not found');
    }

    return prisma.booking.findMany({
      where: { customerId: customer.id },
      orderBy: { createdAt: 'desc' },
      include: {
        room: { select: { roomNumber: true, roomType: { select: { name: true } } } },
      },
    });
  },

  async getMyInvoices(userId) {
    const customer = await prisma.customer.findUnique({
      where: { userId, isActive: true },
      select: { id: true },
    });

    if (!customer) {
      throw new Error('Customer account not found');
    }

    return prisma.invoice.findMany({
      where: { customerId: customer.id },
      orderBy: { createdAt: 'desc' },
    });
  },

  async updateProfile(userId, data) {
    const customer = await prisma.customer.findUnique({
      where: { userId, isActive: true },
      select: { id: true },
    });

    if (!customer) {
      throw new Error('Customer account not found');
    }

    const customerData = {};
    const userData = {};

    const customerFields = ['passport', 'nationalId', 'phone', 'email', 'address', 'country', 'emergencyContact', 'emergencyPhone'];
    for (const field of customerFields) {
      if (data[field] !== undefined) customerData[field] = data[field];
    }

    if (data.fullName !== undefined) userData.fullName = data.fullName;
    if (data.phone !== undefined) userData.phone = data.phone;

    await prisma.$transaction([
      prisma.customer.update({ where: { id: customer.id }, data: customerData }),
      prisma.user.update({ where: { id: userId }, data: userData }),
    ]);

    return prisma.customer.findUnique({
      where: { id: customer.id },
      include: { user: { select: USER_SELECT } },
    });
  },
};

export default portalService;
