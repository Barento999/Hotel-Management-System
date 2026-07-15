import { prisma } from '../config/database.js';

export const supplierService = {
  async getAll(pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;

    const [suppliers, total] = await Promise.all([
      prisma.supplier.findMany({
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          _count: { select: { items: true, purchases: true } },
        },
      }),
      prisma.supplier.count(),
    ]);

    return {
      suppliers,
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
    const supplier = await prisma.supplier.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            category: { select: { id: true, name: true } },
            branch: { select: { id: true, name: true } },
          },
        },
        purchases: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: {
            items: { include: { item: { select: { name: true } } } },
          },
        },
      },
    });

    if (!supplier) {
      throw new Error('Supplier not found');
    }

    return supplier;
  },

  async create(data) {
    const supplier = await prisma.supplier.create({
      data: {
        name: data.name,
        contactPerson: data.contactPerson || null,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address || null,
        city: data.city || null,
        country: data.country || null,
      },
    });

    return supplier;
  },

  async update(id, data) {
    const supplier = await prisma.supplier.findUnique({ where: { id } });
    if (!supplier) {
      throw new Error('Supplier not found');
    }

    const updated = await prisma.supplier.update({
      where: { id },
      data,
    });

    return updated;
  },

  async delete(id) {
    const supplier = await prisma.supplier.findUnique({
      where: { id },
      include: { _count: { select: { items: true, purchases: true } } },
    });

    if (!supplier) {
      throw new Error('Supplier not found');
    }

    if (supplier._count.items > 0) {
      throw new Error('Cannot delete supplier with existing inventory items');
    }

    if (supplier._count.purchases > 0) {
      throw new Error('Cannot delete supplier with existing purchase records');
    }

    await prisma.supplier.delete({ where: { id } });
    return { message: 'Supplier deleted successfully' };
  },
};

export default supplierService;
