import { prisma } from '../config/database.js';

export const attendanceService = {
  async getAll(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const { employeeId, status, date, startDate, endDate } = filters;

    const where = {};
    if (employeeId) where.employeeId = employeeId;
    if (status) where.status = status;
    if (date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      where.date = { gte: d, lt: next };
    }
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const [attendances, total] = await Promise.all([
      prisma.attendance.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          employee: {
            include: {
              user: { select: { id: true, fullName: true, email: true, avatar: true } },
              department: { select: { id: true, name: true } },
            },
          },
        },
      }),
      prisma.attendance.count({ where }),
    ]);

    return {
      attendances,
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

  async checkIn(employeeId) {
    const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
    if (!employee) {
      throw new Error('Employee not found');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await prisma.attendance.findFirst({
      where: {
        employeeId,
        date: today,
      },
    });

    if (existing) {
      throw new Error('Already checked in today');
    }

    const now = new Date();
    const nineAM = new Date(today);
    nineAM.setHours(9, 0, 0, 0);

    const attendance = await prisma.attendance.create({
      data: {
        employeeId,
        date: today,
        checkIn: now,
        status: now > nineAM ? 'LATE' : 'PRESENT',
      },
      include: {
        employee: {
          include: {
            user: { select: { id: true, fullName: true } },
            department: { select: { id: true, name: true } },
          },
        },
      },
    });

    return attendance;
  },

  async checkOut(employeeId) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await prisma.attendance.findFirst({
      where: {
        employeeId,
        date: today,
      },
    });

    if (!attendance) {
      throw new Error('No check-in record found for today');
    }

    if (attendance.checkOut) {
      throw new Error('Already checked out today');
    }

    const updated = await prisma.attendance.update({
      where: { id: attendance.id },
      data: { checkOut: new Date() },
      include: {
        employee: {
          include: {
            user: { select: { id: true, fullName: true } },
            department: { select: { id: true, name: true } },
          },
        },
      },
    });

    return updated;
  },

  async update(id, data) {
    const attendance = await prisma.attendance.findUnique({ where: { id } });
    if (!attendance) {
      throw new Error('Attendance record not found');
    }

    const updated = await prisma.attendance.update({
      where: { id },
      data: {
        status: data.status || undefined,
        notes: data.notes !== undefined ? data.notes : undefined,
        checkIn: data.checkIn ? new Date(data.checkIn) : undefined,
        checkOut: data.checkOut ? new Date(data.checkOut) : undefined,
      },
      include: {
        employee: {
          include: {
            user: { select: { id: true, fullName: true } },
            department: { select: { id: true, name: true } },
          },
        },
      },
    });

    return updated;
  },
};

export default attendanceService;
