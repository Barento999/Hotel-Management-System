import { prisma } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';
import PDFDocument from 'pdfkit';

function generateInvoiceNumber() {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `INV-${dateStr}-${random}`;
}

export const invoiceService = {
  async getAllInvoices(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const { status, customerId, bookingId, startDate, endDate } = filters;

    const where = {};
    if (status) where.status = status;
    if (customerId) where.customerId = customerId;
    if (bookingId) where.bookingId = bookingId;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [invoices, total] = await Promise.all([
      prisma.invoice.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          customer: { include: { user: { select: { id: true, fullName: true, email: true } } } },
          booking: { select: { id: true, bookingNumber: true } },
          items: true,
        },
      }),
      prisma.invoice.count({ where }),
    ]);

    return {
      invoices,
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

  async getInvoiceById(id) {
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        customer: { include: { user: true } },
        booking: {
          include: {
            room: { include: { roomType: true } },
            payments: true,
          },
        },
        items: true,
      },
    });

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    return invoice;
  },

  async createInvoice(data) {
    const booking = await prisma.booking.findUnique({ where: { id: data.bookingId } });
    if (!booking) {
      throw new Error('Booking not found');
    }

    const items = data.items || [];
    let subtotal = 0;
    const invoiceItems = items.map((item) => {
      const total = item.quantity * item.unitPrice;
      subtotal += total;
      return {
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total,
      };
    });

    const tax = data.tax || subtotal * 0.1;
    const discount = data.discount || 0;
    const total = subtotal - discount + tax;

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: generateInvoiceNumber(),
        bookingId: data.bookingId,
        customerId: data.customerId,
        subtotal,
        tax,
        discount,
        total,
        status: 'DRAFT',
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        items: { create: invoiceItems },
      },
      include: { items: true },
    });

    return invoice;
  },

  async updateInvoice(id, data) {
    const invoice = await prisma.invoice.findUnique({ where: { id } });
    if (!invoice) {
      throw new Error('Invoice not found');
    }

    const updateData = {};
    if (data.status) updateData.status = data.status;
    if (data.dueDate) updateData.dueDate = new Date(data.dueDate);
    if (data.tax !== undefined) updateData.tax = data.tax;
    if (data.discount !== undefined) updateData.discount = data.discount;
    if (data.status === 'PAID') updateData.paidAt = new Date();

    const updated = await prisma.invoice.update({
      where: { id },
      data: updateData,
      include: { items: true },
    });

    return updated;
  },

  async generateInvoicePDF(id) {
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        customer: { include: { user: true } },
        booking: { include: { room: { include: { roomType: true } } } },
        items: true,
      },
    });

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(24).font('Helvetica-Bold').text('INVOICE', { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(12).font('Helvetica');
      doc.text(`Invoice Number: ${invoice.invoiceNumber}`);
      doc.text(`Date: ${new Date(invoice.createdAt).toLocaleDateString()}`);
      if (invoice.dueDate) {
        doc.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`);
      }
      doc.text(`Status: ${invoice.status}`);
      doc.moveDown();

      doc.fontSize(14).font('Helvetica-Bold').text('Customer Information');
      doc.fontSize(10).font('Helvetica');
      doc.text(`Name: ${invoice.customer.user.fullName}`);
      doc.text(`Email: ${invoice.customer.user.email}`);
      if (invoice.customer.phone) doc.text(`Phone: ${invoice.customer.phone}`);
      doc.moveDown();

      if (invoice.booking) {
        doc.fontSize(14).font('Helvetica-Bold').text('Booking Information');
        doc.fontSize(10).font('Helvetica');
        doc.text(`Booking Number: ${invoice.booking.bookingNumber}`);
        doc.text(`Room: ${invoice.booking.room.roomNumber} (${invoice.booking.room.roomType.name})`);
        doc.moveDown();
      }

      doc.fontSize(14).font('Helvetica-Bold').text('Items');
      doc.moveDown(0.5);

      const tableTop = doc.y;
      doc.fontSize(10).font('Helvetica-Bold');
      doc.text('Description', 50, tableTop, { width: 200 });
      doc.text('Qty', 260, tableTop, { width: 50, align: 'right' });
      doc.text('Unit Price', 320, tableTop, { width: 80, align: 'right' });
      doc.text('Total', 420, tableTop, { width: 80, align: 'right' });

      doc.moveTo(50, tableTop + 15).lineTo(500, tableTop + 15).stroke();

      doc.font('Helvetica');
      let y = tableTop + 25;
      for (const item of invoice.items) {
        doc.text(item.description, 50, y, { width: 200 });
        doc.text(item.quantity.toString(), 260, y, { width: 50, align: 'right' });
        doc.text(`$${item.unitPrice.toFixed(2)}`, 320, y, { width: 80, align: 'right' });
        doc.text(`$${item.total.toFixed(2)}`, 420, y, { width: 80, align: 'right' });
        y += 20;
      }

      doc.moveTo(50, y).lineTo(500, y).stroke();
      y += 15;

      doc.font('Helvetica-Bold');
      doc.text('Subtotal:', 320, y, { width: 80, align: 'right' });
      doc.text(`$${invoice.subtotal.toFixed(2)}`, 420, y, { width: 80, align: 'right' });
      y += 20;

      doc.font('Helvetica');
      doc.text('Tax:', 320, y, { width: 80, align: 'right' });
      doc.text(`$${invoice.tax.toFixed(2)}`, 420, y, { width: 80, align: 'right' });
      y += 20;

      if (invoice.discount > 0) {
        doc.text('Discount:', 320, y, { width: 80, align: 'right' });
        doc.text(`-$${invoice.discount.toFixed(2)}`, 420, y, { width: 80, align: 'right' });
        y += 20;
      }

      doc.moveTo(320, y).lineTo(500, y).stroke();
      y += 10;
      doc.fontSize(14).font('Helvetica-Bold');
      doc.text('Total:', 320, y, { width: 80, align: 'right' });
      doc.text(`$${invoice.total.toFixed(2)}`, 420, y, { width: 80, align: 'right' });

      doc.moveDown(3);
      doc.fontSize(10).font('Helvetica').text('Thank you for your business!', { align: 'center' });

      doc.end();
    });
  },
};

export default invoiceService;
