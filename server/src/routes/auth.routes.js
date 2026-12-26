import { Router } from 'express';
import {
  getMe,
  login,
  logout,
  register,
  updateProfile,
  verifyRegistration,
  verifyLogin,
} from '../controllers/auth.controller.js';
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
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);
router.patch('/profile', requireAuth, updateProfile);

export default router;
