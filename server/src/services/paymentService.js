import { prisma } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

function generatePaymentNumber() {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `PAY-${dateStr}-${random}`;
}

export const paymentService = {
  async getAllPayments(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const { status, paymentMethod, bookingId, processedBy, startDate, endDate } = filters;

    const where = {};
    if (status) where.status = status;
    if (paymentMethod) where.paymentMethod = paymentMethod;
    if (bookingId) where.bookingId = bookingId;
    if (processedBy) where.processedBy = processedBy;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          booking: {
            select: {
              id: true, bookingNumber: true, totalAmount: true,
              customer: { include: { user: { select: { fullName: true, email: true } } } },
            },
          },
          processor: { select: { id: true, fullName: true, email: true } },
        },
      }),
      prisma.payment.count({ where }),
    ]);

    return {
      payments,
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

  async createPayment(data) {
    const booking = await prisma.booking.findUnique({ where: { id: data.bookingId } });
    if (!booking) {
      throw new Error('Booking not found');
    }

    const existingPayments = await prisma.payment.aggregate({
      where: { bookingId: data.bookingId, status: 'COMPLETED' },
      _sum: { amount: true },
    });

    const totalPaid = existingPayments._sum.amount || 0;
    const remaining = booking.totalAmount - totalPaid;

    if (data.amount > remaining) {
      throw new Error(`Amount exceeds remaining balance of ${remaining}`);
    }

    const payment = await prisma.payment.create({
      data: {
        paymentNumber: generatePaymentNumber(),
        bookingId: data.bookingId,
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        status: data.status || 'PENDING',
        reference: data.reference || null,
        processedBy: data.processedBy || null,
        notes: data.notes || null,
      },
      include: {
        booking: { select: { id: true, bookingNumber: true, totalAmount: true } },
      },
    });

    if (data.status === 'COMPLETED') {
      const newTotalPaid = totalPaid + data.amount;
      if (newTotalPaid >= booking.totalAmount) {
        const invoices = await prisma.invoice.findMany({
          where: { bookingId: data.bookingId, status: { not: 'PAID' } },
        });

        for (const invoice of invoices) {
          await prisma.invoice.update({
            where: { id: invoice.id },
            data: { status: 'PAID', paidAt: new Date() },
          });
        }
      }
    }

    return payment;
  },

  async getPaymentStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [totalPayments, pending, completed, failed, refunded, todayTotal, thisMonthTotal] = await Promise.all([
      prisma.payment.count(),
      prisma.payment.count({ where: { status: 'PENDING' } }),
      prisma.payment.count({ where: { status: 'COMPLETED' } }),
      prisma.payment.count({ where: { status: 'FAILED' } }),
      prisma.payment.count({ where: { status: 'REFUNDED' } }),
      prisma.payment.aggregate({
        where: { status: 'COMPLETED', createdAt: { gte: today, lt: tomorrow } },
        _sum: { amount: true },
      }),
      prisma.payment.aggregate({
        where: {
          status: 'COMPLETED',
          createdAt: { gte: new Date(today.getFullYear(), today.getMonth(), 1) },
        },
        _sum: { amount: true },
      }),
    ]);

    return {
      totalPayments,
      pending,
      completed,
      failed,
      refunded,
      todayTotal: todayTotal._sum.amount || 0,
      thisMonthTotal: thisMonthTotal._sum.amount || 0,
    };
  },

  async processRefund(id) {
    const payment = await prisma.payment.findUnique({ where: { id } });
    if (!payment) {
      throw new Error('Payment not found');
    }

    if (payment.status !== 'COMPLETED') {
      throw new Error('Only completed payments can be refunded');
    }

    const updated = await prisma.payment.update({
      where: { id },
      data: { status: 'REFUNDED' },
    });

    return updated;
  },
};

export default paymentService;
