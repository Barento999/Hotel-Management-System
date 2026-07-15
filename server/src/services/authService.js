import { prisma } from '../config/database.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { userRepository } from '../repositories/userRepository.js';
import env from '../config/environment.js';

function generateAccessToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.fullName },
    env.JWT_SECRET,
    { expiresIn: '24h' }
  );
}

function generateRefreshToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );
}

function generateTokens(user) {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  return { accessToken, refreshToken };
}

export const authService = {
  async register(data) {
    const existing = await userRepository.findByEmail(data.email);
    if (existing) {
      throw new Error('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(data.password, env.BCRYPT_SALT_ROUNDS);
    const user = await userRepository.create({
      email: data.email,
      password: hashedPassword,
      fullName: data.fullName,
      phone: data.phone || null,
      role: data.role || 'CUSTOMER',
    });

    const tokens = generateTokens(user);
    await userRepository.updateRefreshToken(user.id, tokens.refreshToken);

    const { password, refreshToken, ...userWithoutSensitive } = user;
    return { user: userWithoutSensitive, ...tokens };
  },

  async login(email, password) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    const tokens = generateTokens(user);
    await userRepository.updateRefreshToken(user.id, tokens.refreshToken);

    const { password: _, refreshToken: __, ...userWithoutSensitive } = user;
    return { user: userWithoutSensitive, ...tokens };
  },

  async refreshToken(token) {
    if (!token) {
      throw new Error('Refresh token required');
    }

    let decoded;
    try {
      decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
    } catch {
      throw new Error('Invalid or expired refresh token');
    }

    const user = await userRepository.findByRefreshToken(token);
    if (!user) {
      throw new Error('Invalid refresh token');
    }

    const accessToken = generateAccessToken(user);
    return { accessToken };
  },

  async forgotPassword(email) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      return { message: 'If the email exists, a reset link has been sent' };
    }

    const resetToken = uuidv4();
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);

    await userRepository.update(user.id, {
      resetToken,
      resetTokenExpiry,
    });

    return { resetToken, message: 'Reset token generated' };
  },

  async resetPassword(token, password) {
    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gt: new Date() },
      },
    });

    if (!user) {
      throw new Error('Invalid or expired reset token');
    }

    const hashedPassword = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
    await userRepository.update(user.id, {
      password: hashedPassword,
      resetToken: null,
      resetTokenExpiry: null,
    });

    return { message: 'Password reset successful' };
  },

  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const { password, refreshToken, resetToken, resetTokenExpiry, ...profile } = user;
    return profile;
  },

  async updateProfile(userId, data) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const allowedFields = ['fullName', 'phone', 'avatar'];
    const updateData = {};
    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updateData[field] = data[field];
      }
    }

    const updated = await userRepository.update(userId, updateData);
    const { password, refreshToken, resetToken, resetTokenExpiry, ...profile } = updated;
    return profile;
  },

  async changePassword(userId, currentPassword, newPassword) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      throw new Error('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(newPassword, env.BCRYPT_SALT_ROUNDS);
    await userRepository.update(userId, { password: hashedPassword });

    return { message: 'Password changed successfully' };
  },
};

export default authService;
