import { prisma } from '../config/database.js';

export const departmentService = {
  async getAll() {
    const departments = await prisma.department.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { employees: true } },
      },
    });

    return departments;
  },

  async getById(id) {
    const department = await prisma.department.findUnique({
      where: { id },
      include: {
        employees: {
          include: {
            user: { select: { id: true, fullName: true, email: true, phone: true, avatar: true } },
          },
        },
      },
    });

    if (!department) {
      throw new Error('Department not found');
    }

    return department;
  },

  async create(data) {
    const existing = await prisma.department.findFirst({
      where: { name: data.name },
    });

    if (existing) {
      throw new Error('Department name already exists');
    }

    const department = await prisma.department.create({
      data: {
        name: data.name,
        description: data.description || null,
        headId: data.headId || null,
      },
    });

    return department;
  },

  async update(id, data) {
    const department = await prisma.department.findUnique({ where: { id } });
    if (!department) {
      throw new Error('Department not found');
    }

    if (data.name && data.name !== department.name) {
      const duplicate = await prisma.department.findFirst({
        where: { name: data.name, id: { not: id } },
      });
      if (duplicate) {
        throw new Error('Department name already exists');
      }
    }

    const updated = await prisma.department.update({
      where: { id },
      data: {
        name: data.name || undefined,
        description: data.description !== undefined ? data.description : undefined,
        headId: data.headId !== undefined ? data.headId : undefined,
      },
    });

    return updated;
  },

  async delete(id) {
    const department = await prisma.department.findUnique({
      where: { id },
      include: { _count: { select: { employees: true } } },
    });

    if (!department) {
      throw new Error('Department not found');
    }

    if (department._count.employees > 0) {
      throw new Error('Cannot delete department with existing employees');
    }

    await prisma.department.delete({ where: { id } });
    return { message: 'Department deleted successfully' };
  },
};

export default departmentService;
