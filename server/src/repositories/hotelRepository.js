import prisma from '../config/database.js';

export const hotelRepository = {
  async findFirst() {
    try {
      return await prisma.hotel.findFirst({
        include: {
          branches: true,
        },
      });
    } catch (error) {
      throw new Error(`Error finding hotel: ${error.message}`);
    }
  },

  async create(data) {
    try {
      return await prisma.hotel.create({ data });
    } catch (error) {
      throw new Error(`Error creating hotel: ${error.message}`);
    }
  },

  async update(id, data) {
    try {
      return await prisma.hotel.update({ where: { id }, data });
    } catch (error) {
      throw new Error(`Error updating hotel: ${error.message}`);
    }
  },
};

export default hotelRepository;
