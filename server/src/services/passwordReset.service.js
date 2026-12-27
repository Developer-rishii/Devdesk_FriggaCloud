import { createHash, randomBytes } from 'node:crypto';
import { User } from '../models/User.model.js';
import { AppError } from '../utils/AppError.js';
import { mailService } from './email.service.js';

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;
const GENERIC_FORGOT_MESSAGE =
  'If an account with that email exists, instructions have been sent to your email.';

function hashResetToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

/**
 * Initiate a password reset for local/hybrid accounts, or guide Google-only users.
 */
export async function requestPasswordReset(email) {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !user.emailVerified) {
    return { message: GENERIC_FORGOT_MESSAGE };
  }

  if (user.authProvider === 'google' || !user.password) {
    try {
      await mailService.sendGoogleAccountNoticeEmail(user.email);
    } catch {
      // Do not leak account provider or fail if SMTP is unavailable
    }
    return { message: GENERIC_FORGOT_MESSAGE };
  }

  const rawToken = randomBytes(32).toString('hex');
  user.passwordResetTokenHash = hashResetToken(rawToken);
  user.passwordResetExpiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
  await user.save();

  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const resetUrl = `${clientUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

  try {
    await mailService.sendPasswordResetEmail(user.email, resetUrl);
  } catch {
    user.passwordResetTokenHash = null;
    user.passwordResetExpiresAt = null;
    await user.save();
    throw new AppError(
      'Unable to send password reset email. Please try again later.',
      503
    );
  }

  return { message: GENERIC_FORGOT_MESSAGE };
}

/**
 * Reset a local/hybrid user's password using a valid, non-expired reset token.
 */
export async function resetUserPassword({ token, password }) {
  const tokenHash = hashResetToken(token);
  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).select('+password +passwordResetTokenHash +passwordResetExpiresAt');

  if (!user || user.authProvider === 'google') {
    throw new AppError('Invalid or expired password reset token.', 400);
  }

  user.password = password;
  user.passwordResetTokenHash = null;
  user.passwordResetExpiresAt = null;
  await user.save();

  return {
    message: 'Password reset successful. You can now sign in with your new password.',
  };
}
