import authService from '../services/authService.js';
import { success, error } from '../utils/response.js';

export async function register(req, res) {
  try {
    const result = await authService.register(req.body);
    return success(res, result, 'Registration successful', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return success(res, {
      accessToken: result.accessToken,
      user: result.user,
    }, 'Login successful');
  } catch (err) {
    return error(res, err.message, err.statusCode || 401);
  }
}

export async function refreshToken(req, res) {
  try {
    const token = req.cookies?.refreshToken || req.body.refreshToken;
    const result = await authService.refreshToken(token);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return success(res, { accessToken: result.accessToken }, 'Token refreshed');
  } catch (err) {
    return error(res, err.message, err.statusCode || 401);
  }
}

export async function getProfile(req, res) {
  try {
    const user = await authService.getProfile(req.user.id);
    return success(res, user);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function updateProfile(req, res) {
  try {
    const user = await authService.updateProfile(req.user.id, req.body);
    return success(res, user, 'Profile updated');
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(req.user.id, currentPassword, newPassword);
    return success(res, null, 'Password changed successfully');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function forgotPassword(req, res) {
  try {
    await authService.forgotPassword(req.body.email);
    return success(res, null, 'Password reset email sent');
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

export async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;
    await authService.resetPassword(token, newPassword);
    return success(res, null, 'Password reset successful');
  } catch (err) {
    return error(res, err.message, err.statusCode || 400);
  }
}

export async function logout(req, res) {
  try {
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });
    return success(res, null, 'Logged out successfully');
  } catch (err) {
    return error(res, err.message, 500);
  }
}

export default {
  register,
  login,
  refreshToken,
  getProfile,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  logout,
};
