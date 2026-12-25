import jwt from 'jsonwebtoken';
import { AppError } from './AppError.js';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError('JWT_SECRET is not configured on the server.', 500);
  }
  return secret;
}

/**
 * Sign a JWT access token for a user payload.
 */
export function signToken(payload) {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/**
 * Verify a JWT access token and return its decoded payload.
 */
export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}
