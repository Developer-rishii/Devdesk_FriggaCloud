import {
  loginUser,
  registerUser,
  updateUserProfile,
  verifyLoginOtp,
  verifyRegistrationOtp,
} from '../services/auth.service.js';
import {
  requestPasswordReset,
  resetUserPassword,
} from '../services/passwordReset.service.js';
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
} from '../utils/authCookies.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
  verifyLoginOtpSchema,
} from '../validators/auth.validator.js';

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

    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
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
    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
    res.status(200).json({
      message: 'Registration successful.',
      user,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/forgot-password
 */
export async function forgotPassword(req, res, next) {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);
    const result = await requestPasswordReset(email);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/reset-password
 */
export async function resetPassword(req, res, next) {
  try {
    const validated = resetPasswordSchema.parse(req.body);
    const result = await resetUserPassword(validated);
    res.status(200).json(result);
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
