import { Router } from 'express';
import {
  forgotPassword,
  getMe,
  login,
  logout,
  register,
  resetPassword,
  updateProfile,
  verifyLogin,
  verifyRegistration,
} from '../controllers/auth.controller.js';
import {
  handleGoogleCallback,
  initiateGoogleAuth,
  linkGoogle,
} from '../controllers/googleAuth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import {
  authRateLimiter,
  loginRateLimiter,
} from '../middleware/rateLimit.middleware.js';

const router = Router();

router.post('/register', authRateLimiter, register);
router.post('/register/verify', authRateLimiter, verifyRegistration);
router.post('/login', loginRateLimiter, authRateLimiter, login);
router.post('/login/verify', authRateLimiter, verifyLogin);
router.post('/forgot-password', authRateLimiter, forgotPassword);
router.post('/reset-password', authRateLimiter, resetPassword);
router.get('/google', authRateLimiter, initiateGoogleAuth);
router.get('/google/callback', authRateLimiter, handleGoogleCallback);
router.post('/google/link', authRateLimiter, linkGoogle);
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);
router.patch('/profile', requireAuth, updateProfile);

export default router;
