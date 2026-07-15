import { prisma } from '../config/database.js';

export const dashboardService = {
  async getDashboardStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);

    const [
      todayBookings,
      totalRooms,
      occupiedRooms,
      availableRooms,
      maintenanceRooms,
      reservedRooms,
      cleaningRooms,
      todayCheckIns,
      todayCheckOuts,
      pendingBookings,
      monthlyRevenue,
      monthlyPayments,
      pendingPayments,
      activeGuests,
      pendingHousekeeping,
    ] = await Promise.all([
      prisma.booking.count({
        where: { createdAt: { gte: today, lt: tomorrow } },
      }),
      prisma.room.count({ where: { isActive: true } }),
      prisma.room.count({ where: { status: 'OCCUPIED' } }),
      prisma.room.count({ where: { status: 'AVAILABLE' } }),
      prisma.room.count({ where: { status: 'MAINTENANCE' } }),
      prisma.room.count({ where: { status: 'RESERVED' } }),
      prisma.room.count({ where: { status: 'CLEANING' } }),
      prisma.booking.count({
        where: { status: 'CHECKED_IN', actualCheckIn: { gte: today, lt: tomorrow } },
      }),
      prisma.booking.count({
        where: { status: 'CHECKED_OUT', actualCheckOut: { gte: today, lt: tomorrow } },
      }),
      prisma.booking.count({ where: { status: 'PENDING' } }),
      prisma.revenue.aggregate({
        where: { date: { gte: thisMonth, lt: nextMonth } },
        _sum: { amount: true },
      }),
      prisma.payment.aggregate({
        where: { status: 'COMPLETED', createdAt: { gte: thisMonth, lt: nextMonth } },
        _sum: { amount: true },
      }),
      prisma.payment.count({ where: { status: 'PENDING' } }),
      prisma.booking.count({ where: { status: 'CHECKED_IN' } }),
      prisma.housekeeping.count({ where: { status: { in: ['PENDING', 'IN_PROGRESS'] } } }),
    ]);

    const occupancyRate = totalRooms > 0 ? ((occupiedRooms / totalRooms) * 100).toFixed(2) : 0;

    return {
      todayBookings,
      totalRooms,
      occupiedRooms,
      availableRooms,
      maintenanceRooms,
      reservedRooms,
      cleaningRooms,
      occupancyRate: parseFloat(occupancyRate),
      todayCheckIns,
      todayCheckOuts,
      pendingBookings,
      monthlyRevenue: monthlyRevenue._sum.amount || 0,
      monthlyPayments: monthlyPayments._sum.amount || 0,
      pendingPayments,
      activeGuests,
      pendingHousekeeping,
    };
  },

  async getMonthlyRevenue() {
    const today = new Date();
    const months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
      months.push({ monthStart, monthEnd, label: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) });
    }

    const revenueData = await Promise.all(
      months.map(async (m) => {
        const [revenue, expenses] = await Promise.all([
          prisma.revenue.aggregate({
            where: { date: { gte: m.monthStart, lte: m.monthEnd } },
            _sum: { amount: true },
          }),
          prisma.expense.aggregate({
            where: { date: { gte: m.monthStart, lte: m.monthEnd } },
            _sum: { amount: true },
          }),
        ]);
        return {
          month: m.label,
          revenue: revenue._sum.amount || 0,
          expenses: expenses._sum.amount || 0,
          net: (revenue._sum.amount || 0) - (expenses._sum.amount || 0),
        };
      })
    );

    return revenueData;
  },

  async getRoomTypeStats() {
    const stats = await prisma.roomType.findMany({
      select: {
        id: true,
        name: true,
        basePrice: true,
        _count: { select: { rooms: true } },
      },
    });

    const roomStatusByType = await prisma.room.groupBy({
      by: ['roomTypeId', 'status'],
      _count: { id: true },
    });

    const statusMap = {};
    for (const entry of roomStatusByType) {
      if (!statusMap[entry.roomTypeId]) {
        statusMap[entry.roomTypeId] = {};
      }
      statusMap[entry.roomTypeId][entry.status] = entry._count.id;
    }

    return stats.map((st) => ({
      id: st.id,
      name: st.name,
      basePrice: st.basePrice,
      totalRooms: st._count.rooms,
      statusBreakdown: statusMap[st.id] || {},
    }));
  },

  async getRecentActivity() {
    const recentBookings = await prisma.booking.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        bookingNumber: true,
        status: true,
        createdAt: true,
        customer: { include: { user: { select: { fullName: true } } } },
        room: { select: { roomNumber: true } },
      },
    });

    const recentPayments = await prisma.payment.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        paymentNumber: true,
        amount: true,
        status: true,
        paymentMethod: true,
        createdAt: true,
      },
    });

    const recentCheckIns = await prisma.booking.findMany({
      where: { actualCheckIn: { not: null } },
      orderBy: { actualCheckIn: 'desc' },
      take: 5,
      select: {
        id: true,
        bookingNumber: true,
        actualCheckIn: true,
        customer: { include: { user: { select: { fullName: true } } } },
        room: { select: { roomNumber: true } },
      },
    });

    return {
      recentBookings,
      recentPayments,
      recentCheckIns,
    };
  },

  async getNotifications(userId) {
    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.notification.count({
        where: { userId, isRead: false },
      }),
    ]);

    return { notifications, unreadCount };
  },
};

export default dashboardService;
