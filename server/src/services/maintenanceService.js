import { prisma } from '../config/database.js';

export const maintenanceService = {
  async getAllTasks(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const { status, priority, roomId, assignedTo } = filters;

    const where = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (roomId) where.roomId = roomId;
    if (assignedTo) where.assignedTo = assignedTo;

    const [tasks, total] = await Promise.all([
      prisma.maintenance.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          room: { include: { roomType: { select: { name: true } } } },
          assignee: { select: { id: true, fullName: true, email: true, avatar: true } },
        },
      }),
      prisma.maintenance.count({ where }),
    ]);

    return {
      tasks,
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

  async getStats() {
    const [total, pending, inProgress, completed] = await Promise.all([
      prisma.maintenance.count(),
      prisma.maintenance.count({ where: { status: 'PENDING' } }),
      prisma.maintenance.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.maintenance.count({ where: { status: 'COMPLETED' } }),
    ]);

    const byPriority = await prisma.maintenance.groupBy({
      by: ['priority'],
      _count: { id: true },
    });

    return {
      total,
      pending,
      inProgress,
      completed,
      byPriority: byPriority.map((item) => ({ priority: item.priority, count: item._count.id })),
    };
  },

  async createTask(data) {
    const room = await prisma.room.findUnique({ where: { id: data.roomId } });
    if (!room) {
      throw new Error('Room not found');
    }

    const task = await prisma.maintenance.create({
      data: {
        roomId: data.roomId,
        title: data.title,
        description: data.description || null,
        priority: data.priority || 'MEDIUM',
        status: 'PENDING',
        assignedTo: data.assignedTo || null,
        estimatedCost: data.estimatedCost !== undefined && data.estimatedCost !== '' ? parseFloat(data.estimatedCost) : null,
        actualCost: data.actualCost !== undefined && data.actualCost !== '' ? parseFloat(data.actualCost) : null,
      },
      include: {
        room: { select: { id: true, roomNumber: true, roomType: { select: { name: true } } } },
        assignee: { select: { id: true, fullName: true, email: true } },
      },
    });

    await prisma.room.update({
      where: { id: data.roomId },
      data: { status: 'MAINTENANCE' },
    });

    return task;
  },

  async updateTask(id, data) {
    const task = await prisma.maintenance.findUnique({ where: { id } });
    if (!task) {
      throw new Error('Maintenance task not found');
    }

    const updateData = {};
    if (data.title) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.priority) updateData.priority = data.priority;
    if (data.estimatedCost !== undefined) updateData.estimatedCost = data.estimatedCost === '' ? null : parseFloat(data.estimatedCost);
    if (data.actualCost !== undefined) updateData.actualCost = data.actualCost === '' ? null : parseFloat(data.actualCost);

    const updated = await prisma.maintenance.update({
      where: { id },
      data: updateData,
      include: {
        room: { select: { id: true, roomNumber: true, roomType: { select: { name: true } } } },
        assignee: { select: { id: true, fullName: true, email: true } },
      },
    });

    return updated;
  },

  async assignTask(id, employeeId) {
    const task = await prisma.maintenance.findUnique({ where: { id } });
    if (!task) {
      throw new Error('Maintenance task not found');
    }

    const updated = await prisma.maintenance.update({
      where: { id },
      data: {
        assignedTo: employeeId,
        status: 'IN_PROGRESS',
      },
      include: {
        room: { select: { id: true, roomNumber: true } },
        assignee: { select: { id: true, fullName: true, email: true } },
      },
    });

    return updated;
  },

  async completeTask(id, data) {
    const task = await prisma.maintenance.findUnique({ where: { id } });
    if (!task) {
      throw new Error('Maintenance task not found');
    }

    const updated = await prisma.maintenance.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        actualCost: data?.actualCost !== undefined && data.actualCost !== '' ? parseFloat(data.actualCost) : task.actualCost,
      },
      include: {
        room: { select: { id: true, roomNumber: true } },
        assignee: { select: { id: true, fullName: true, email: true } },
      },
    });

    const hasOtherActive = await prisma.maintenance.count({
      where: {
        roomId: task.roomId,
        status: { in: ['PENDING', 'IN_PROGRESS'] },
        id: { not: id },
      },
    });

    if (hasOtherActive === 0) {
      await prisma.room.update({
        where: { id: task.roomId },
        data: { status: 'AVAILABLE' },
      });
    }

    return updated;
  },

  async remove(id) {
    const task = await prisma.maintenance.findUnique({ where: { id } });
    if (!task) {
      throw new Error('Maintenance task not found');
    }

    await prisma.maintenance.delete({ where: { id } });

    const hasOtherActive = await prisma.maintenance.count({
      where: {
        roomId: task.roomId,
        status: { in: ['PENDING', 'IN_PROGRESS'] },
      },
    });

    if (hasOtherActive === 0) {
      await prisma.room.update({
        where: { id: task.roomId },
        data: { status: 'AVAILABLE' },
      });
    }

    return { message: 'Maintenance task deleted successfully' };
  },
};

export default maintenanceService;
