import { rateLimit } from 'express-rate-limit';

/**
 * Rate limiter for authentication endpoints to mitigate brute-force attempts.
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    message: 'Too many authentication attempts. Please try again later.',
  },
});
