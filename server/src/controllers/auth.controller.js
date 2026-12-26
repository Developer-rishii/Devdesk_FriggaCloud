import { AUTH_COOKIE_NAME } from '../middleware/auth.middleware.js';
import {
  loginUser,
  registerUser,
  updateUserProfile,
  verifyRegistrationOtp,
  verifyLoginOtp,
} from '../services/auth.service.js';
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
  verifyLoginOtpSchema,
} from '../validators/auth.validator.js';

const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function getCookieOptions() {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction,
    maxAge: COOKIE_MAX_AGE_MS,
    path: '/',
  };
}

/**
 * POST /api/auth/register
 */
export async function register(req, res, next) {
  try {
    const validated = registerSchema.parse(req.body);
    const challenge = await registerUser(validated);
    res.status(202).json(challenge);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/login
 */
export async function login(req, res, next) {
  try {
    const validated = loginSchema.parse(req.body);
    const challenge = await loginUser(validated);

    res.status(200).json(challenge);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/login/verify
 */
export async function verifyLogin(req, res, next) {
  try {
    const validated = verifyLoginOtpSchema.parse(req.body);
    const { user, token } = await verifyLoginOtp(validated);

    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
    res.status(200).json({
      message: 'Login successful.',
      user,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/register/verify
 */
export async function verifyRegistration(req, res, next) {
  try {
    const validated = verifyLoginOtpSchema.parse(req.body);
    const { user, token } = await verifyRegistrationOtp(validated);
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
    res.status(200).json({
      message: 'Registration successful.',
      user,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/logout
 */
export function logout(_req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
  res.status(200).json({ message: 'Logged out successfully.' });
}

/**
 * GET /api/auth/me
 */
export function getMe(req, res) {
  res.status(200).json({
    user: req.user.toSafeObject(),
  });
}

/**
 * PATCH /api/auth/profile
 */
export async function updateProfile(req, res, next) {
  try {
    const validated = updateProfileSchema.parse(req.body);
    const { user } = await updateUserProfile(req.user._id, validated);
    res.status(200).json({
      message: 'Profile updated successfully.',
      user,
    });
  } catch (error) {
    next(error);
  }
}
