import prisma from '../config/database.js';
import { paginationMeta } from '../utils/pagination.js';

export const invoiceRepository = {
  async findAll(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
      const { status, bookingId, customerId, search } = filters;

      const where = {};
      if (status) where.status = status;
      if (bookingId) where.bookingId = bookingId;
      if (customerId) where.customerId = customerId;
      if (search) {
        where.OR = [
          { invoiceNumber: { contains: search, mode: 'insensitive' } },
          { booking: { bookingNumber: { contains: search, mode: 'insensitive' } } },
        ];
      }

      const [invoices, total] = await Promise.all([
        prisma.invoice.findMany({
          where,
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
            booking: {
              select: {
                id: true,
                bookingNumber: true,
              },
            },
            customer: {
              select: {
                id: true,
                email: true,
                user: {
                  select: { fullName: true },
                },
              },
            },
            items: true,
          },
        }),
        prisma.invoice.count({ where }),
      ]);

      return {
        invoices,
        pagination: paginationMeta(total, page, limit),
      };
    } catch (error) {
      throw new Error(`Error finding invoices: ${error.message}`);
    }
  },

  async findById(id) {
    try {
      return await prisma.invoice.findUnique({
        where: { id },
        include: {
          items: true,
          booking: {
            include: {
              room: {
                select: { roomNumber: true },
              },
              roomType: {
                select: { name: true },
              },
              payments: true,
            },
          },
          customer: {
            include: {
              user: {
                select: { fullName: true, email: true, phone: true },
              },
            },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error finding invoice by id: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.invoice.create({
        data,
        include: {
          items: true,
          booking: true,
          customer: true,
        },
      });
    } catch (error) {
      throw new Error(`Error creating invoice: ${error.message}`);
    }
  },

  async update(id, data) {
    try {
      return await prisma.invoice.update({
        where: { id },
        data,
        include: {
          items: true,
          booking: true,
          customer: true,
        },
      });
    } catch (error) {
      throw new Error(`Error updating invoice: ${error.message}`);
    }
  },

  async findByBookingId(bookingId) {
    try {
      return await prisma.invoice.findMany({
        where: { bookingId },
        orderBy: { createdAt: 'desc' },
        include: {
          items: true,
        },
      });
    } catch (error) {
      throw new Error(`Error finding invoices by booking: ${error.message}`);
    }
  },
};

export default invoiceRepository;
