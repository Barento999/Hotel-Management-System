import { prisma } from '../config/database.js';

export const settingService = {
  async get(key) {
    const setting = await prisma.setting.findUnique({ where: { key } });
    if (!setting) {
      return null;
    }
    return setting;
  },

  async getByCategory(category) {
    const settings = await prisma.setting.findMany({
      where: { category },
      orderBy: { key: 'asc' },
    });
    return settings;
  },

  async set(key, value, category = null) {
    const existing = await prisma.setting.findUnique({ where: { key } });

    if (existing) {
      const updated = await prisma.setting.update({
        where: { key },
        data: { value, category: category !== undefined ? category : existing.category },
      });
      return updated;
    }

    const created = await prisma.setting.create({
      data: { key, value, category },
    });
    return created;
  },

  async getAll() {
    const settings = await prisma.setting.findMany({
      orderBy: { category: 'asc' },
    });

    const grouped = {};
    for (const setting of settings) {
      const cat = setting.category || 'general';
      if (!grouped[cat]) {
        grouped[cat] = [];
      }
      grouped[cat].push(setting);
    }

    return { settings, grouped };
  },
};

export default settingService;
