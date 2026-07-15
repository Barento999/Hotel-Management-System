import { Router } from 'express';
import { register, login, refreshToken, forgotPassword, resetPassword, getProfile, updateProfile, changePassword, logout } from '../controllers/authController.js';
import { auth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { registerValidation, loginValidation, forgotPasswordValidation, resetPasswordValidation, updateProfileValidation, changePasswordValidation } from '../validators/authValidator.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/register', authLimiter, registerValidation, validate, register);
router.post('/login', authLimiter, loginValidation, validate, login);
router.post('/refresh-token', authLimiter, refreshToken);
router.post('/forgot-password', authLimiter, forgotPasswordValidation, validate, forgotPassword);
router.post('/reset-password', authLimiter, resetPasswordValidation, validate, resetPassword);

router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfileValidation, validate, updateProfile);
router.put('/change-password', auth, changePasswordValidation, validate, changePassword);
router.post('/logout', auth, logout);

export default router;
