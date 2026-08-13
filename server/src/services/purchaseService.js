import { prisma } from '../config/database.js';

function generatePurchaseNumber() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `PO-${timestamp}-${random}`;
}

export const purchaseService = {
  async getAll(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const { supplierId, status, search } = filters;

    const where = {};
    if (supplierId) where.supplierId = supplierId;
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { purchaseNumber: { contains: search, mode: 'insensitive' } },
        { supplier: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [purchases, total] = await Promise.all([
      prisma.purchase.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          supplier: { select: { id: true, name: true, phone: true, email: true } },
          recorder: { select: { id: true, fullName: true } },
          items: {
            include: { item: { select: { id: true, name: true, unit: true } } },
          },
        },
      }),
      prisma.purchase.count({ where }),
    ]);

    return {
      purchases,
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
    const purchase = await prisma.purchase.findUnique({
      where: { id },
      include: {
        supplier: { select: { id: true, name: true, phone: true, email: true, address: true } },
        recorder: { select: { id: true, fullName: true } },
        items: {
          include: { item: { select: { id: true, name: true, unit: true } } },
        },
      },
    });

    if (!purchase) {
      throw new Error('Purchase order not found');
    }

    return purchase;
  },

  async create(data, recordedBy) {
    if (!data.supplierId) {
      throw new Error('Supplier is required');
    }
    if (!Array.isArray(data.items) || data.items.length === 0) {
      throw new Error('At least one item is required');
    }

    const supplier = await prisma.supplier.findUnique({ where: { id: data.supplierId } });
    if (!supplier) {
      throw new Error('Supplier not found');
    }

    const items = [];
    for (const line of data.items) {
      const item = await prisma.inventoryItem.findUnique({ where: { id: line.itemId } });
      if (!item) {
        throw new Error(`Inventory item not found: ${line.itemId}`);
      }
      const quantity = parseFloat(line.quantity);
      const unitPrice = parseFloat(line.unitPrice);
      if (isNaN(quantity) || quantity <= 0) {
        throw new Error('Quantity must be a positive number');
      }
      if (isNaN(unitPrice) || unitPrice < 0) {
        throw new Error('Unit price must be a positive number');
      }
      items.push({
        itemId: item.id,
        quantity,
        unitPrice,
        total: quantity * unitPrice,
      });
    }

    const totalAmount = items.reduce((sum, line) => sum + line.total, 0);

    return prisma.purchase.create({
      data: {
        purchaseNumber: generatePurchaseNumber(),
        supplierId: data.supplierId,
        totalAmount,
        status: 'PENDING',
        recordedBy: recordedBy || null,
        notes: data.notes || null,
        items: {
          create: items,
        },
      },
      include: {
        supplier: { select: { id: true, name: true, phone: true, email: true } },
        recorder: { select: { id: true, fullName: true } },
        items: {
          include: { item: { select: { id: true, name: true, unit: true } } },
        },
      },
    });
  },

  async updateStatus(id, status, data = {}) {
    const purchase = await prisma.purchase.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!purchase) {
      throw new Error('Purchase order not found');
    }

    if (!['PENDING', 'RECEIVED', 'CANCELLED'].includes(status)) {
      throw new Error('Invalid purchase status');
    }

    if (status === 'RECEIVED' && purchase.status === 'RECEIVED') {
      throw new Error('Purchase order already received');
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (status === 'RECEIVED') {
        for (const line of purchase.items) {
          await tx.inventoryItem.update({
            where: { id: line.itemId },
            data: { quantity: { increment: line.quantity } },
          });

          await tx.stockTransaction.create({
            data: {
              itemId: line.itemId,
              type: 'IN',
              quantity: line.quantity,
              reference: purchase.purchaseNumber,
              performedBy: data.recordedBy || purchase.recordedBy || null,
              notes: `Received from purchase order ${purchase.purchaseNumber}`,
            },
          });
        }
      }

      return tx.purchase.update({
        where: { id },
        data: { status },
        include: {
          supplier: { select: { id: true, name: true, phone: true, email: true } },
          recorder: { select: { id: true, fullName: true } },
          items: {
            include: { item: { select: { id: true, name: true, unit: true } } },
          },
        },
      });
    });

    return updated;
  },

  async remove(id) {
    const purchase = await prisma.purchase.findUnique({ where: { id } });
    if (!purchase) {
      throw new Error('Purchase order not found');
    }
    if (purchase.status === 'RECEIVED') {
      throw new Error('Cannot delete a received purchase order');
    }

    await prisma.purchase.delete({ where: { id } });
    return { message: 'Purchase order deleted successfully' };
  },
};

export default purchaseService;
