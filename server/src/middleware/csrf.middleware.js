import { AUTH_COOKIE_NAME } from './auth.middleware.js';
import { AppError } from '../utils/AppError.js';

const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function requireCookieCsrfProtection(req, _res, next) {
  if (
    !UNSAFE_METHODS.has(req.method) ||
    !req.cookies?.[AUTH_COOKIE_NAME] ||
    req.headers.authorization?.startsWith('Bearer ')
  ) {
    return next();
  }

  const expectedOrigin = new URL(
    process.env.CLIENT_URL || 'http://localhost:5173',
  ).origin;
  if (req.get('Origin') !== expectedOrigin) {
    return next(new AppError('Invalid request origin.', 403));
  }
  return next();
}
