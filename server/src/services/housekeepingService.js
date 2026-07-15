import { prisma } from '../config/database.js';

export const housekeepingService = {
  async getAllTasks(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const { status, type, priority, roomId, assignedTo } = filters;

    const where = {};
    if (status) where.status = status;
    if (type) where.type = type;
    if (priority) where.priority = priority;
    if (roomId) where.roomId = roomId;
    if (assignedTo) where.assignedTo = assignedTo;

    const [tasks, total] = await Promise.all([
      prisma.housekeeping.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          room: { include: { roomType: { select: { name: true } } } },
          assignee: { select: { id: true, fullName: true, email: true, avatar: true } },
        },
      }),
      prisma.housekeeping.count({ where }),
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

  async createTask(data) {
    const room = await prisma.room.findUnique({ where: { id: data.roomId } });
    if (!room) {
      throw new Error('Room not found');
    }

    const task = await prisma.housekeeping.create({
      data: {
        roomId: data.roomId,
        assignedTo: data.assignedTo || null,
        status: 'PENDING',
        type: data.type || 'CLEANING',
        priority: data.priority || 'MEDIUM',
        notes: data.notes || null,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
      },
      include: {
        room: { select: { id: true, roomNumber: true, roomType: { select: { name: true } } } },
        assignee: { select: { id: true, fullName: true, email: true } },
      },
    });

    return task;
  },

  async updateTask(id, data) {
    const task = await prisma.housekeeping.findUnique({ where: { id } });
    if (!task) {
      throw new Error('Task not found');
    }

    const updateData = {};
    if (data.status) updateData.status = data.status;
    if (data.type) updateData.type = data.type;
    if (data.priority) updateData.priority = data.priority;
    if (data.notes !== undefined) updateData.notes = data.notes;
    if (data.scheduledAt) updateData.scheduledAt = new Date(data.scheduledAt);
    if (data.completedAt) updateData.completedAt = new Date(data.completedAt);

    const updated = await prisma.housekeeping.update({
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
    const task = await prisma.housekeeping.findUnique({ where: { id } });
    if (!task) {
      throw new Error('Task not found');
    }

    const updated = await prisma.housekeeping.update({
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

  async completeTask(id) {
    const task = await prisma.housekeeping.findUnique({ where: { id } });
    if (!task) {
      throw new Error('Task not found');
    }

    const updated = await prisma.housekeeping.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
      },
      include: {
        room: { select: { id: true, roomNumber: true } },
        assignee: { select: { id: true, fullName: true, email: true } },
      },
    });

    if (task.type === 'CLEANING') {
      await prisma.room.update({
        where: { id: task.roomId },
        data: { status: 'AVAILABLE' },
      });
    }

    return updated;
  },

  async getStats() {
    const [total, pending, inProgress, completed] = await Promise.all([
      prisma.housekeeping.count(),
      prisma.housekeeping.count({ where: { status: 'PENDING' } }),
      prisma.housekeeping.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.housekeeping.count({ where: { status: 'COMPLETED' } }),
    ]);

    const byType = await prisma.housekeeping.groupBy({
      by: ['type'],
      _count: { id: true },
    });

    const byPriority = await prisma.housekeeping.groupBy({
      by: ['priority'],
      _count: { id: true },
    });

    return {
      total,
      pending,
      inProgress,
      completed,
      byType: byType.map((item) => ({ type: item.type, count: item._count.id })),
      byPriority: byPriority.map((item) => ({ priority: item.priority, count: item._count.id })),
    };
  },
};

export default housekeepingService;
