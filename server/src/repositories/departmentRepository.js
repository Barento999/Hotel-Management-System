import prisma from '../config/database.js';

export const departmentRepository = {
  async findAll() {
    try {
      return await prisma.department.findMany({
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: { employees: true },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error finding departments: ${error.message}`);
    }
  },

  async findById(id) {
    try {
      return await prisma.department.findUnique({
        where: { id },
        include: {
          employees: {
            select: {
              id: true,
              employeeId: true,
              position: true,
              user: {
                select: { fullName: true, email: true },
              },
            },
          },
        },
      });
    } catch (error) {
      throw new Error(`Error finding department by id: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.department.create({ data });
    } catch (error) {
      throw new Error(`Error creating department: ${error.message}`);
    }
  },

  async update(id, data) {
    try {
      return await prisma.department.update({ where: { id }, data });
    } catch (error) {
      throw new Error(`Error updating department: ${error.message}`);
    }
  },

  async delete(id) {
    try {
      return await prisma.department.delete({ where: { id } });
    } catch (error) {
      throw new Error(`Error deleting department: ${error.message}`);
    }
  },
};

export default departmentRepository;
