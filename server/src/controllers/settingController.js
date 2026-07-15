import settingService from '../services/settingService.js';
import { success, error } from '../utils/response.js';

export async function getAll(req, res) {
  try {
    const result = await settingService.getAll();
    return success(res, result);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function getByCategory(req, res) {
  try {
    const settings = await settingService.getByCategory(req.params.category);
    return success(res, settings);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function set(req, res) {
  try {
    const { key, value, category } = req.body;
    const setting = await settingService.set(key, value, category);
    return success(res, setting, 'Setting updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export default { getAll, getByCategory, set };
