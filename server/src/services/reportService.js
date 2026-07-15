import { prisma } from '../config/database.js';

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function startOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  return startOfDay(d);
}

function endOfWeek(date) {
  const d = startOfWeek(date);
  d.setDate(d.getDate() + 6);
  return endOfDay(d);
}

function startOfMonth(year, month) {
  return new Date(year, month - 1, 1);
}

function endOfMonth(year, month) {
  return new Date(year, month, 0, 23, 59, 59, 999);
}

export const reportService = {
  async getDailyReport(date = new Date()) {
    const start = startOfDay(date);
    const end = endOfDay(date);

    const [bookings, checkIns, checkOuts, payments, expenses, revenues, restaurantOrders] = await Promise.all([
      prisma.booking.count({ where: { createdAt: { gte: start, lte: end } } }),
      prisma.booking.count({ where: { actualCheckIn: { gte: start, lte: end } } }),
      prisma.booking.count({ where: { actualCheckOut: { gte: start, lte: end } } }),
      prisma.payment.aggregate({
        where: { status: 'COMPLETED', createdAt: { gte: start, lte: end } },
        _sum: { amount: true },
        _count: { id: true },
      }),
      prisma.expense.aggregate({
        where: { date: { gte: start, lte: end } },
        _sum: { amount: true },
        _count: { id: true },
      }),
      prisma.revenue.aggregate({
        where: { date: { gte: start, lte: end } },
        _sum: { amount: true },
        _count: { id: true },
      }),
      prisma.restaurantOrder.aggregate({
        where: { createdAt: { gte: start, lte: end }, status: { not: 'CANCELLED' } },
        _sum: { totalAmount: true },
        _count: { id: true },
      }),
    ]);

    const roomStats = await prisma.room.groupBy({
      by: ['status'],
      _count: { id: true },
    });

    return {
      date: start,
      bookings,
      checkIns,
      checkOuts,
      payments: { count: payments._count.id, total: payments._sum.amount || 0 },
      expenses: { count: expenses._count.id, total: expenses._sum.amount || 0 },
      revenues: { count: revenues._count.id, total: revenues._sum.amount || 0 },
      restaurantOrders: { count: restaurantOrders._count.id, total: restaurantOrders._sum.totalAmount || 0 },
      roomDistribution: roomStats.map((r) => ({ status: r.status, count: r._count.id })),
    };
  },

  async getWeeklyReport(startDate = new Date()) {
    const start = startOfWeek(startDate);
    const end = endOfWeek(startDate);

    const [bookings, payments, expenses, revenues, restaurantOrders] = await Promise.all([
      prisma.booking.count({ where: { createdAt: { gte: start, lte: end } } }),
      prisma.payment.aggregate({
        where: { status: 'COMPLETED', createdAt: { gte: start, lte: end } },
        _sum: { amount: true },
      }),
      prisma.expense.aggregate({
        where: { date: { gte: start, lte: end } },
        _sum: { amount: true },
      }),
      prisma.revenue.aggregate({
        where: { date: { gte: start, lte: end } },
        _sum: { amount: true },
      }),
      prisma.restaurantOrder.aggregate({
        where: { createdAt: { gte: start, lte: end }, status: { not: 'CANCELLED' } },
        _sum: { totalAmount: true },
      }),
    ]);

    return {
      period: { start, end },
      bookings,
      totalPayments: payments._sum.amount || 0,
      totalExpenses: expenses._sum.amount || 0,
      totalRevenues: revenues._sum.amount || 0,
      totalRestaurantOrders: restaurantOrders._sum.totalAmount || 0,
      netIncome: (revenues._sum.amount || 0) - (expenses._sum.amount || 0),
    };
  },

  async getMonthlyReport(month, year) {
    const start = startOfMonth(year, month);
    const end = endOfMonth(year, month);

    const [bookings, payments, expenses, revenues, restaurantOrders, newCustomers] = await Promise.all([
      prisma.booking.count({ where: { createdAt: { gte: start, lte: end } } }),
      prisma.payment.aggregate({
        where: { status: 'COMPLETED', createdAt: { gte: start, lte: end } },
        _sum: { amount: true },
      }),
      prisma.expense.aggregate({
        where: { date: { gte: start, lte: end } },
        _sum: { amount: true },
      }),
      prisma.revenue.aggregate({
        where: { date: { gte: start, lte: end } },
        _sum: { amount: true },
      }),
      prisma.restaurantOrder.aggregate({
        where: { createdAt: { gte: start, lte: end }, status: { not: 'CANCELLED' } },
        _sum: { totalAmount: true },
      }),
      prisma.customer.count({ where: { createdAt: { gte: start, lte: end } } }),
    ]);

    const totalRooms = await prisma.room.count({ where: { isActive: true } });
    const occupiedDays = await prisma.booking.count({
      where: {
        status: { in: ['CHECKED_IN', 'CHECKED_OUT'] },
        checkInDate: { gte: start, lte: end },
      },
    });
    const occupancyRate = totalRooms > 0 ? ((occupiedDays / (totalRooms * (end.getDate()))) * 100).toFixed(2) : 0;

    return {
      period: { month, year, start, end },
      bookings,
      totalPayments: payments._sum.amount || 0,
      totalExpenses: expenses._sum.amount || 0,
      totalRevenues: revenues._sum.amount || 0,
      totalRestaurantOrders: restaurantOrders._sum.totalAmount || 0,
      newCustomers,
      occupancyRate: parseFloat(occupancyRate),
      netIncome: (revenues._sum.amount || 0) - (expenses._sum.amount || 0),
    };
  },

  async getYearlyReport(year) {
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31, 23, 59, 59, 999);

    const [bookings, payments, expenses, revenues, restaurantOrders, newCustomers, newEmployees] = await Promise.all([
      prisma.booking.count({ where: { createdAt: { gte: start, lte: end } } }),
      prisma.payment.aggregate({
        where: { status: 'COMPLETED', createdAt: { gte: start, lte: end } },
        _sum: { amount: true },
      }),
      prisma.expense.aggregate({
        where: { date: { gte: start, lte: end } },
        _sum: { amount: true },
      }),
      prisma.revenue.aggregate({
        where: { date: { gte: start, lte: end } },
        _sum: { amount: true },
      }),
      prisma.restaurantOrder.aggregate({
        where: { createdAt: { gte: start, lte: end }, status: { not: 'CANCELLED' } },
        _sum: { totalAmount: true },
      }),
      prisma.customer.count({ where: { createdAt: { gte: start, lte: end } } }),
      prisma.employee.count({ where: { createdAt: { gte: start, lte: end } } }),
    ]);

    return {
      period: { year, start, end },
      bookings,
      totalPayments: payments._sum.amount || 0,
      totalExpenses: expenses._sum.amount || 0,
      totalRevenues: revenues._sum.amount || 0,
      totalRestaurantOrders: restaurantOrders._sum.totalAmount || 0,
      newCustomers,
      newEmployees,
      netIncome: (revenues._sum.amount || 0) - (expenses._sum.amount || 0),
    };
  },

  async getOccupancyReport(filters = {}) {
    const { startDate, endDate, branchId } = filters;
    const where = { isActive: true };
    if (branchId) where.branchId = branchId;

    const totalRooms = await prisma.room.count({ where });

    const bookingsWhere = {
      status: { in: ['CHECKED_IN', 'CHECKED_OUT'] },
    };
    if (startDate) bookingsWhere.checkInDate = { gte: new Date(startDate) };
    if (endDate) bookingsWhere.checkOutDate = { lte: new Date(endDate) };
    if (branchId) bookingsWhere.branchId = branchId;

    const occupiedBookings = await prisma.booking.count({ where: bookingsWhere });

    const roomStats = await prisma.room.groupBy({
      by: ['status'],
      where: branchId ? { branchId } : {},
      _count: { id: true },
    });

    const roomTypeStats = await prisma.room.groupBy({
      by: ['roomTypeId'],
      where: branchId ? { branchId } : {},
      _count: { id: true },
    });

    const roomTypes = await prisma.roomType.findMany({
      select: { id: true, name: true },
    });

    const roomTypeMap = {};
    for (const rt of roomTypes) {
      roomTypeMap[rt.id] = rt.name;
    }

    return {
      totalRooms,
      occupiedBookings,
      occupancyRate: totalRooms > 0 ? ((occupiedBookings / totalRooms) * 100).toFixed(2) : 0,
      roomDistribution: roomStats.map((r) => ({ status: r.status, count: r._count.id })),
      byRoomType: roomTypeStats.map((r) => ({
        type: roomTypeMap[r.roomTypeId] || r.roomTypeId,
        count: r._count.id,
      })),
    };
  },

  async getRevenueReport(filters = {}) {
    const { startDate, endDate, branchId, category } = filters;
    const where = {};
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }
    if (branchId) where.branchId = branchId;
    if (category) where.category = category;

    const [totalRevenue, byCategory, byBranch] = await Promise.all([
      prisma.revenue.aggregate({ where, _sum: { amount: true }, _count: { id: true } }),
      prisma.revenue.groupBy({
        by: ['category'],
        where,
        _sum: { amount: true },
        _count: { id: true },
        orderBy: { _sum: { amount: 'desc' } },
      }),
      prisma.revenue.groupBy({
        by: ['branchId'],
        where,
        _sum: { amount: true },
        _count: { id: true },
      }),
    ]);

    const branches = await prisma.branch.findMany({ select: { id: true, name: true } });
    const branchMap = {};
    for (const b of branches) {
      branchMap[b.id] = b.name;
    }

    return {
      totalAmount: totalRevenue._sum.amount || 0,
      totalCount: totalRevenue._count.id,
      byCategory: byCategory.map((r) => ({
        category: r.category,
        amount: r._sum.amount,
        count: r._count.id,
      })),
      byBranch: byBranch.map((r) => ({
        branch: branchMap[r.branchId] || r.branchId,
        amount: r._sum.amount,
        count: r._count.id,
      })),
    };
  },

  async getGuestReport(filters = {}) {
    const { startDate, endDate } = filters;
    const where = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [totalGuests, vipGuests, blacklistedGuests, withBookings, byCountry] = await Promise.all([
      prisma.customer.count({ where }),
      prisma.customer.count({ where: { ...where, isVip: true } }),
      prisma.customer.count({ where: { ...where, isBlacklisted: true } }),
      prisma.customer.count({
        where: { ...where, bookings: { some: {} } },
      }),
      prisma.customer.groupBy({
        by: ['country'],
        where: { ...where, country: { not: null } },
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 20,
      }),
    ]);

    return {
      totalGuests,
      vipGuests,
      blacklistedGuests,
      returningGuests: withBookings,
      byCountry: byCountry.map((r) => ({ country: r.country, count: r._count.id })),
    };
  },

  async getInventoryReport(filters = {}) {
    const { branchId, categoryId } = filters;
    const where = {};
    if (branchId) where.branchId = branchId;
    if (categoryId) where.categoryId = categoryId;

    const [totalItems, totalValue, lowStockCount, outOfStock, byCategory] = await Promise.all([
      prisma.inventoryItem.count({ where }),
      prisma.inventoryItem.aggregate({ where, _sum: { costPrice: true }, _count: { id: true } }),
      prisma.inventoryItem.count({ where: { ...where, quantity: { lte: prisma.inventoryItem.fields.minimumStock }, quantity: { gt: 0 } } }),
      prisma.inventoryItem.count({ where: { ...where, quantity: 0 } }),
      prisma.inventoryItem.groupBy({
        by: ['categoryId'],
        where,
        _sum: { quantity: true, costPrice: true },
        _count: { id: true },
      }),
    ]);

    const categories = await prisma.inventoryCategory.findMany({ select: { id: true, name: true } });
    const categoryMap = {};
    for (const c of categories) {
      categoryMap[c.id] = c.name;
    }

    return {
      totalItems,
      totalValue: totalValue._sum.costPrice || 0,
      lowStockCount,
      outOfStock,
      byCategory: byCategory.map((r) => ({
        category: categoryMap[r.categoryId] || r.categoryId,
        totalQuantity: r._sum.quantity,
        totalValue: r._sum.costPrice,
        count: r._count.id,
      })),
    };
  },

  async getStaffReport(filters = {}) {
    const { departmentId, branchId } = filters;
    const where = {};
    if (departmentId) where.departmentId = departmentId;
    if (branchId) where.branchId = branchId;

    const [totalStaff, activeStaff, byDepartment, byBranch] = await Promise.all([
      prisma.employee.count({ where }),
      prisma.employee.count({ where: { ...where, isActive: true } }),
      prisma.employee.groupBy({
        by: ['departmentId'],
        where,
        _count: { id: true },
      }),
      prisma.employee.groupBy({
        by: ['branchId'],
        where,
        _count: { id: true },
      }),
    ]);

    const departments = await prisma.department.findMany({ select: { id: true, name: true } });
    const departmentMap = {};
    for (const d of departments) {
      departmentMap[d.id] = d.name;
    }

    const branches = await prisma.branch.findMany({ select: { id: true, name: true } });
    const branchMap = {};
    for (const b of branches) {
      branchMap[b.id] = b.name;
    }

    const avgSalary = await prisma.employee.aggregate({
      where: { ...where, isActive: true },
      _avg: { salary: true },
    });

    return {
      totalStaff,
      activeStaff,
      inactiveStaff: totalStaff - activeStaff,
      averageSalary: avgSalary._avg.salary || 0,
      byDepartment: byDepartment.map((r) => ({
        department: departmentMap[r.departmentId] || 'Unassigned',
        count: r._count.id,
      })),
      byBranch: byBranch.map((r) => ({
        branch: branchMap[r.branchId] || 'Unassigned',
        count: r._count.id,
      })),
    };
  },

  async getExpenseReport(filters = {}) {
    const { startDate, endDate, branchId, category } = filters;
    const where = {};
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }
    if (branchId) where.branchId = branchId;
    if (category) where.category = category;

    const [totalExpenses, byCategory, byBranch] = await Promise.all([
      prisma.expense.aggregate({ where, _sum: { amount: true }, _count: { id: true } }),
      prisma.expense.groupBy({
        by: ['category'],
        where,
        _sum: { amount: true },
        _count: { id: true },
        orderBy: { _sum: { amount: 'desc' } },
      }),
      prisma.expense.groupBy({
        by: ['branchId'],
        where,
        _sum: { amount: true },
        _count: { id: true },
      }),
    ]);

    const branches = await prisma.branch.findMany({ select: { id: true, name: true } });
    const branchMap = {};
    for (const b of branches) {
      branchMap[b.id] = b.name;
    }

    return {
      totalAmount: totalExpenses._sum.amount || 0,
      totalCount: totalExpenses._count.id,
      byCategory: byCategory.map((r) => ({
        category: r.category,
        amount: r._sum.amount,
        count: r._count.id,
      })),
      byBranch: byBranch.map((r) => ({
        branch: branchMap[r.branchId] || r.branchId,
        amount: r._sum.amount,
        count: r._count.id,
      })),
    };
  },

  async getRestaurantReport(filters = {}) {
    const { startDate, endDate, categoryId } = filters;
    const where = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }
    where.status = { not: 'CANCELLED' };

    const [totalOrders, totalRevenue, byStatus, popularItems] = await Promise.all([
      prisma.restaurantOrder.count({ where }),
      prisma.restaurantOrder.aggregate({ where, _sum: { totalAmount: true } }),
      prisma.restaurantOrder.groupBy({
        by: ['status'],
        where,
        _count: { id: true },
        _sum: { totalAmount: true },
      }),
      prisma.restaurantOrderItem.groupBy({
        by: ['itemId'],
        _sum: { quantity: true, total: true },
        _count: { id: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 10,
      }),
    ]);

    const items = await prisma.restaurantItem.findMany({
      select: { id: true, name: true },
    });
    const itemMap = {};
    for (const i of items) {
      itemMap[i.id] = i.name;
    }

    return {
      totalOrders,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      averageOrderValue: totalOrders > 0 ? (totalRevenue._sum.totalAmount / totalOrders).toFixed(2) : 0,
      byStatus: byStatus.map((r) => ({
        status: r.status,
        count: r._count.id,
        total: r._sum.totalAmount,
      })),
      popularItems: popularItems.map((r) => ({
        item: itemMap[r.itemId] || r.itemId,
        totalQuantity: r._sum.quantity,
        totalRevenue: r._sum.total,
        orderCount: r._count.id,
      })),
    };
  },
};

export default reportService;
