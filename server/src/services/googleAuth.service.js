import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.model.js';
import { AppError } from '../utils/AppError.js';
import { signToken, verifyToken } from '../utils/jwt.js';
import { mailService } from './email.service.js';

function signStateNonce(nonce) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError('JWT_SECRET is not configured on the server.', 500);
  }
  const sig = createHmac('sha256', secret).update(nonce).digest('hex');
  return `${nonce}.${sig}`;
}

/**
 * Create a stateless HMAC-signed OAuth state token and cookie value.
 */
export function createOAuthState() {
  const nonce = randomBytes(24).toString('hex');
  return signStateNonce(nonce);
}

/**
 * Validate the OAuth state query parameter against the signed state cookie.
 */
export function verifyOAuthState(queryState, cookieState) {
  if (!queryState || !cookieState || typeof queryState !== 'string') {
    return false;
  }
  const [nonce] = queryState.split('.');
  if (!nonce) return false;

  const expected = signStateNonce(nonce);
  const queryBuf = Buffer.from(queryState);
  const cookieBuf = Buffer.from(cookieState);
  const expectedBuf = Buffer.from(expected);

  return (
    queryBuf.length === expectedBuf.length &&
    cookieBuf.length === expectedBuf.length &&
    timingSafeEqual(queryBuf, expectedBuf) &&
    timingSafeEqual(cookieBuf, expectedBuf)
  );
}

/**
 * Resolve a verified Google profile into a unified DevDesk session or explicit link challenge.
 */
export async function handleGoogleProfile(profile) {
  if (!profile?.googleId || !profile?.email) {
    throw new AppError('Google account did not provide a valid email.', 400);
  }
  if (!profile.emailVerified) {
    throw new AppError('Your Google email address must be verified.', 403);
  }

  let user = await User.findOne({ googleId: profile.googleId });
  if (user) {
    mailService.sendGoogleLoginNotification(user.email, user.name).catch(() => {});
    return {
      status: 'authenticated',
      user: user.toSafeObject(),
      token: signToken({ sub: user._id.toString(), role: user.role }),
    };
  }

  const existingByEmail = await User.findOne({ email: profile.email });
  if (existingByEmail) {
    const linkToken = jwt.sign(
      {
        purpose: 'google_link',
        email: profile.email,
        googleId: profile.googleId,
        avatarUrl: profile.avatarUrl || '',
      },
      process.env.JWT_SECRET,
      { expiresIn: '10m' }
    );
    return {
      status: 'link_required',
      email: profile.email,
      linkToken,
    };
  }

  user = await User.create({
    name: profile.name,
    email: profile.email,
    googleId: profile.googleId,
    authProvider: 'google',
    emailVerified: true,
    avatarUrl: profile.avatarUrl || '',
  });

  mailService.sendGoogleLoginNotification(user.email, user.name).catch(() => {});

  return {
    status: 'authenticated',
    user: user.toSafeObject(),
    token: signToken({ sub: user._id.toString(), role: user.role }),
  };
}

/**
 * Explicitly link a pending Google account after verifying the local account's password.
 */
export async function linkGoogleAccount({ linkToken, password }) {
  if (!linkToken) {
    throw new AppError('Google link session expired. Please try again.', 400);
  }

  let decoded;
  try {
    decoded = verifyToken(linkToken);
  } catch {
    throw new AppError('Google link session expired. Please try again.', 400);
  }

  if (decoded.purpose !== 'google_link' || !decoded.email || !decoded.googleId) {
    throw new AppError('Invalid Google link session.', 400);
  }

  const user = await User.findOne({ email: decoded.email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid password. Unable to link Google account.', 401);
  }

  user.googleId = decoded.googleId;
  user.authProvider = 'both';
  user.emailVerified = true;
  if (!user.avatarUrl && decoded.avatarUrl) {
    user.avatarUrl = decoded.avatarUrl;
  }
  await user.save();

  return {
    user: user.toSafeObject(),
    token: signToken({ sub: user._id.toString(), role: user.role }),
  };
}
