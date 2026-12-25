import { User } from '../models/User.model.js';
import { AppError } from '../utils/AppError.js';
import { signToken } from '../utils/jwt.js';

/**
 * Register a new user and return the safe user object and JWT.
 */
export async function registerUser({ name, email, password }) {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const user = await User.create({ name, email, password });
  const token = signToken({ sub: user._id.toString(), role: user.role });

  return {
    user: user.toSafeObject(),
    token,
  };
}

/**
 * Authenticate a user by email and password and return the safe user object and JWT.
 */
export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken({ sub: user._id.toString(), role: user.role });

  return {
    user: user.toSafeObject(),
    token,
  };
}
