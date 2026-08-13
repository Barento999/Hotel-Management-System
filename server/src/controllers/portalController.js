import portalService from '../services/portalService.js';
import { success, error } from '../utils/response.js';

export async function getProfile(req, res) {
  try {
    const profile = await portalService.getProfile(req.user.id);
    return success(res, profile);
  } catch (err) {
    return error(res, err.message, err.statusCode || 404);
  }
}

export async function updateProfile(req, res) {
  try {
    const profile = await portalService.updateProfile(req.user.id, req.body);
    return success(res, profile, 'Profile updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function getMyBookings(req, res) {
  try {
    const bookings = await portalService.getMyBookings(req.user.id);
    return success(res, bookings);
  } catch (err) {
    return error(res, err.message, err.statusCode || 404);
  }
}

export async function getMyInvoices(req, res) {
  try {
    const invoices = await portalService.getMyInvoices(req.user.id);
    return success(res, invoices);
  } catch (err) {
    return error(res, err.message, err.statusCode || 404);
  }
}

export default {
  getProfile,
  updateProfile,
  getMyBookings,
  getMyInvoices,
};
