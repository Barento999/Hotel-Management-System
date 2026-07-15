import { prisma } from '../config/database.js';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import env from '../config/environment.js';

export const employeeService = {
  async getAllEmployees(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const { departmentId, branchId, isActive, search } = filters;

    const where = {};
    if (departmentId) where.departmentId = departmentId;
    if (branchId) where.branchId = branchId;
    if (isActive !== undefined) where.isActive = isActive === 'true' || isActive === true;
    if (search) {
      where.OR = [
        { user: { fullName: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
        { employeeId: { contains: search, mode: 'insensitive' } },
        { position: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [employees, total] = await Promise.all([
      prisma.employee.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          user: { select: { id: true, email: true, fullName: true, phone: true, avatar: true, role: true } },
          department: { select: { id: true, name: true } },
          branch: { select: { id: true, name: true } },
        },
      }),
      prisma.employee.count({ where }),
    ]);

    return {
      employees,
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

  async getEmployeeById(id) {
    const employee = await prisma.employee.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, fullName: true, phone: true, avatar: true, role: true, isEmailVerified: true } },
        department: true,
        branch: true,
        attendance: { orderBy: { date: 'desc' }, take: 30 },
        payrolls: { orderBy: { createdAt: 'desc' }, take: 12 },
      },
    });

    if (!employee) {
      throw new Error('Employee not found');
    }

    return employee;
  },

  async createEmployee(data) {
    const existingUser = await prisma.user.findFirst({
      where: { email: data.email },
    });
    if (existingUser) {
      throw new Error('Email already exists');
    }

    const existingEmployeeId = await prisma.employee.findFirst({
      where: { employeeId: data.employeeId },
    });
    if (existingEmployeeId) {
      throw new Error('Employee ID already exists');
    }

    const hashedPassword = await bcrypt.hash(data.password || 'employee123', env.BCRYPT_SALT_ROUNDS);

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          fullName: data.fullName,
          phone: data.phone || null,
          role: data.role || 'RECEPTIONIST',
        },
      });

      const employee = await tx.employee.create({
        data: {
          userId: user.id,
          employeeId: data.employeeId,
          departmentId: data.departmentId || null,
          branchId: data.branchId || null,
          position: data.position,
          salary: data.salary,
          hireDate: new Date(data.hireDate),
          shift: data.shift || null,
          isActive: true,
        },
        include: {
          user: { select: { id: true, email: true, fullName: true, phone: true } },
          department: { select: { id: true, name: true } },
          branch: { select: { id: true, name: true } },
        },
      });

      return employee;
    });

    return result;
  },

  async updateEmployee(id, data) {
    const employee = await prisma.employee.findUnique({ where: { id } });
    if (!employee) {
      throw new Error('Employee not found');
    }

    const employeeData = {};
    const userData = {};

    const employeeFields = ['departmentId', 'branchId', 'position', 'salary', 'shift', 'isActive'];
    for (const field of employeeFields) {
      if (data[field] !== undefined) {
        employeeData[field] = field === 'hireDate' ? new Date(data[field]) : data[field];
      }
    }
    if (data.hireDate !== undefined) employeeData.hireDate = new Date(data.hireDate);

    if (data.fullName !== undefined) userData.fullName = data.fullName;
    if (data.phone !== undefined) userData.phone = data.phone;
    if (data.email !== undefined) userData.email = data.email;
    if (data.role !== undefined) userData.role = data.role;

    if (data.password) {
      userData.password = await bcrypt.hash(data.password, env.BCRYPT_SALT_ROUNDS);
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedEmployee = await tx.employee.update({
        where: { id },
        data: employeeData,
      });

      if (Object.keys(userData).length > 0) {
        await tx.user.update({
          where: { id: employee.userId },
          data: userData,
        });
      }

      return tx.employee.findUnique({
        where: { id },
        include: {
          user: { select: { id: true, email: true, fullName: true, phone: true, avatar: true, role: true } },
          department: { select: { id: true, name: true } },
          branch: { select: { id: true, name: true } },
        },
      });
    });

    return result;
  },

  async deleteEmployee(id) {
    const employee = await prisma.employee.findUnique({ where: { id } });
    if (!employee) {
      throw new Error('Employee not found');
    }

    const hasActivePayroll = await prisma.payroll.findFirst({
      where: { employeeId: id, status: 'PENDING' },
    });
    if (hasActivePayroll) {
      throw new Error('Cannot delete employee with pending payroll');
    }

    await prisma.employee.delete({ where: { id } });
    await prisma.user.delete({ where: { id: employee.userId } });

    return { message: 'Employee deleted successfully' };
  },
};

export default employeeService;
