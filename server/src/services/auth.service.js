import bcrypt from 'bcrypt';
import {
  createHmac,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from 'node:crypto';
import { EmailOtpGuard } from '../models/EmailOtpGuard.model.js';
import { LoginChallenge } from '../models/LoginChallenge.model.js';
import { User } from '../models/User.model.js';
import { AppError } from '../utils/AppError.js';
import { signToken } from '../utils/jwt.js';
import { mailService } from './email.service.js';

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const OTP_SEND_WINDOW_MS = 15 * 60 * 1000;
const MAX_OTP_EMAILS_PER_WINDOW = 5;
const MAX_OTP_ATTEMPTS = 5;
const OTP_LOCK_MS = 15 * 60 * 1000;

function hashCode(challengeId, code) {
  return createHmac('sha256', process.env.JWT_SECRET)
    .update(`${challengeId}:${code}`)
    .digest('hex');
}

async function reserveOtpEmail(email) {
  const now = new Date();
  const windowStart = new Date(now.getTime() - OTP_SEND_WINDOW_MS);
  await EmailOtpGuard.updateOne(
    { email },
    { $setOnInsert: { email } },
    { upsert: true },
  );

  const guard = await EmailOtpGuard.findOneAndUpdate(
    {
      email,
      $and: [
        { $or: [{ lockedUntil: null }, { lockedUntil: { $lte: now } }] },
        { $or: [{ lastSentAt: null }, { lastSentAt: { $lte: new Date(now - OTP_RESEND_COOLDOWN_MS) } }] },
        {
          $or: [
            { sendWindowStartedAt: null },
            { sendWindowStartedAt: { $lte: windowStart } },
            { sendCount: { $lt: MAX_OTP_EMAILS_PER_WINDOW } },
          ],
        },
      ],
    },
    [
      {
        $set: {
          sendWindowStartedAt: {
            $cond: [
              {
                $or: [
                  { $eq: [{ $ifNull: ['$sendWindowStartedAt', null] }, null] },
                  { $lte: ['$sendWindowStartedAt', windowStart] },
                ],
              },
              now,
              '$sendWindowStartedAt',
            ],
          },
          sendCount: {
            $cond: [
              {
                $or: [
                  { $eq: [{ $ifNull: ['$sendWindowStartedAt', null] }, null] },
                  { $lte: ['$sendWindowStartedAt', windowStart] },
                ],
              },
              1,
              { $add: [{ $ifNull: ['$sendCount', 0] }, 1] },
            ],
          },
          lastSentAt: now,
        },
      },
    ],
    { new: true },
  );

  if (guard) return guard;

  const current = await EmailOtpGuard.findOne({ email });
  if (current?.lockedUntil > now) {
    throw new AppError('Too many incorrect codes. Try again later.', 429);
  }
  if (
    current?.lastSentAt &&
    current.lastSentAt > new Date(now - OTP_RESEND_COOLDOWN_MS)
  ) {
    throw new AppError('Please wait before requesting another code.', 429);
  }
  throw new AppError('Too many verification emails. Try again later.', 429);
}

async function createOtpChallenge({ email, userId, purpose, pendingName, password }) {
  await reserveOtpEmail(email);
  await LoginChallenge.deleteMany({ email });

  const challengeId = randomUUID();
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const pendingPasswordHash = password
    ? await bcrypt.hash(password, 10)
    : null;

  const challenge = await LoginChallenge.create({
    challengeId,
    email,
    userId: userId || null,
    purpose,
    pendingName: pendingName || null,
    pendingPasswordHash,
    codeHash: hashCode(challengeId, code),
    expiresAt: new Date(Date.now() + OTP_TTL_MS),
  });

  try {
    await mailService.sendOtpEmail(email, code, purpose);
  } catch {
    await LoginChallenge.deleteOne({ _id: challenge._id });
    const guard = await EmailOtpGuard.findOne({ email });
    if (guard) {
      guard.lastSentAt = null;
      guard.sendCount = Math.max(0, guard.sendCount - 1);
      await guard.save();
    }
    throw new AppError(
      'Unable to send the verification code. Please try again later.',
      503,
    );
  }

  return {
    challengeId,
    message: 'A verification code has been sent to your email address.',
  };
}

export async function registerUser({ name, email, password }) {
  const existingUser = await User.findOne({ email });
  if (existingUser?.emailVerified) {
    throw new AppError('An account with this email already exists.', 409);
  }

  return createOtpChallenge({
    email,
    userId: existingUser?._id,
    purpose: 'registration',
    pendingName: name,
    password,
  });
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  return createOtpChallenge({
    email: user.email,
    userId: user._id,
    purpose: 'login',
  });
}

async function recordFailedAttempt(email, challengeId) {
  const now = new Date();
  const lockedUntil = new Date(now.getTime() + OTP_LOCK_MS);
  await LoginChallenge.updateOne(
    { challengeId, attempts: { $lt: MAX_OTP_ATTEMPTS } },
    { $inc: { attempts: 1 } },
  );
  await EmailOtpGuard.updateOne(
    { email },
    [
      {
        $set: {
          failedAttempts: {
            $add: [{ $ifNull: ['$failedAttempts', 0] }, 1],
          },
        },
      },
      {
        $set: {
          lockedUntil: {
            $cond: [
              { $gte: ['$failedAttempts', MAX_OTP_ATTEMPTS] },
              lockedUntil,
              '$lockedUntil',
            ],
          },
        },
      },
    ],
  );
}

async function consumeOtpChallenge(challenge, code) {
  const guard = await EmailOtpGuard.findOne({ email: challenge.email });
  if (guard?.lockedUntil > new Date()) {
    throw new AppError('Too many incorrect codes. Try again later.', 429);
  }
  if (
    !challenge ||
    challenge.expiresAt <= new Date() ||
    challenge.attempts >= MAX_OTP_ATTEMPTS
  ) {
    throw new AppError('The verification code is invalid or expired.', 400);
  }

  const expectedHash = Buffer.from(hashCode(challenge.challengeId, code), 'hex');
  const actualHash = Buffer.from(challenge.codeHash, 'hex');
  if (
    expectedHash.length !== actualHash.length ||
    !timingSafeEqual(expectedHash, actualHash)
  ) {
    await recordFailedAttempt(challenge.email, challenge.challengeId);
    const updatedGuard = await EmailOtpGuard.findOne({
      email: challenge.email,
    });
    if (updatedGuard?.lockedUntil > new Date()) {
      throw new AppError('Too many incorrect codes. Try again later.', 429);
    }
    throw new AppError('The verification code is invalid or expired.', 400);
  }

  return LoginChallenge.findOneAndDelete({
    _id: challenge._id,
    codeHash: challenge.codeHash,
    expiresAt: { $gt: new Date() },
    attempts: { $lt: MAX_OTP_ATTEMPTS },
  });
}

async function resetOtpFailures(email) {
  await EmailOtpGuard.updateOne(
    { email },
    { $set: { failedAttempts: 0, lockedUntil: null } },
  );
}

export async function verifyLoginOtp({ challengeId, code }) {
  const challenge = await LoginChallenge.findOne({
    challengeId,
    purpose: 'login',
  });
  if (!challenge) {
    throw new AppError('The verification code is invalid or expired.', 400);
  }

  const consumed = await consumeOtpChallenge(challenge, code);
  if (!consumed) {
    throw new AppError('The verification code is invalid or expired.', 400);
  }

  const user = await User.findById(consumed.userId);
  if (!user) throw new AppError('User account not found.', 404);
  if (!user.emailVerified) {
    user.emailVerified = true;
    await user.save();
  }
  await resetOtpFailures(consumed.email);
  return {
    user: user.toSafeObject(),
    token: signToken({ sub: user._id.toString(), role: user.role }),
  };
}

export async function verifyRegistrationOtp({ challengeId, code }) {
  const challenge = await LoginChallenge.findOne({
    challengeId,
    purpose: 'registration',
  });
  if (!challenge) {
    throw new AppError('The verification code is invalid or expired.', 400);
  }

  const consumed = await consumeOtpChallenge(challenge, code);
  if (!consumed) {
    throw new AppError('The verification code is invalid or expired.', 400);
  }

  let user;
  if (consumed.userId) {
    user = await User.findById(consumed.userId).select('+password');
    if (!user || user.emailVerified) {
      throw new AppError('The account has already been verified.', 409);
    }
    user.name = consumed.pendingName;
    user.password = consumed.pendingPasswordHash;
    user.emailVerified = true;
    user.$locals.passwordAlreadyHashed = true;
    await user.save();
  } else {
    user = await User.createWithPasswordHash({
      name: consumed.pendingName,
      email: consumed.email,
      password: consumed.pendingPasswordHash,
      emailVerified: true,
    });
  }
  await resetOtpFailures(consumed.email);
  return {
    user: user.toSafeObject(),
    token: signToken({ sub: user._id.toString(), role: user.role }),
  };
}

/**
 * Update authenticated user's profile fields (name, avatarUrl, coverUrl).
 */
export async function updateUserProfile(userId, updates) {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!user) {
    throw new AppError('User account not found.', 404);
  }
  return {
    user: user.toSafeObject(),
  };
}
