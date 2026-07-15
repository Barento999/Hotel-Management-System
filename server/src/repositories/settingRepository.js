import prisma from '../config/database.js';

export const settingRepository = {
  async findByKey(key) {
    try {
      return await prisma.setting.findUnique({ where: { key } });
    } catch (error) {
      throw new Error(`Error finding setting by key: ${error.message}`);
    }
  },

  async findByCategory(category) {
    try {
      return await prisma.setting.findMany({
        where: { category },
        orderBy: { key: 'asc' },
      });
    } catch (error) {
      throw new Error(`Error finding settings by category: ${error.message}`);
    }
  },

  async upsert(key, value, category = null) {
    try {
      return await prisma.setting.upsert({
        where: { key },
        update: { value, category },
        create: { key, value, category },
      });
    } catch (error) {
      throw new Error(`Error upserting setting: ${error.message}`);
    }
  },

  async findAll() {
    try {
      return await prisma.setting.findMany({
        orderBy: { key: 'asc' },
      });
    } catch (error) {
      throw new Error(`Error finding all settings: ${error.message}`);
    }
  },
};

export default settingRepository;
