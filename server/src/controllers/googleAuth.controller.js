import passport, { configurePassport } from '../config/passport.js';
import {
  createOAuthState,
  handleGoogleProfile,
  linkGoogleAccount,
  verifyOAuthState,
} from '../services/googleAuth.service.js';
import {
  AUTH_COOKIE_NAME,
  OAUTH_LINK_COOKIE_NAME,
  OAUTH_STATE_COOKIE_NAME,
  getAuthCookieOptions,
  getShortCookieOptions,
} from '../utils/authCookies.js';
import { linkGoogleSchema } from '../validators/auth.validator.js';

function getClientUrl() {
  return process.env.CLIENT_URL || 'http://localhost:5173';
}

function redirectWithOAuthError(res, message) {
  const url = `${getClientUrl()}/login?oauth=error&message=${encodeURIComponent(message)}`;
  return res.redirect(url);
}

/**
 * GET /api/auth/google
 */
export function initiateGoogleAuth(req, res, next) {
  if (!configurePassport()) {
    return redirectWithOAuthError(res, 'Google OAuth is not configured on the server.');
  }

  const state = createOAuthState();
  res.cookie(OAUTH_STATE_COOKIE_NAME, state, getShortCookieOptions());

  return passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
    state,
    prompt: 'select_account',
  })(req, res, next);
}

/**
 * GET /api/auth/google/callback
 */
export function handleGoogleCallback(req, res, next) {
  if (!configurePassport()) {
    return redirectWithOAuthError(res, 'Google OAuth is not configured on the server.');
  }

  const cookieState = req.cookies?.[OAUTH_STATE_COOKIE_NAME];
  res.clearCookie(OAUTH_STATE_COOKIE_NAME, { path: '/' });

  if (!verifyOAuthState(req.query?.state, cookieState)) {
    return redirectWithOAuthError(res, 'Invalid OAuth state. Please try signing in again.');
  }

  return passport.authenticate('google', { session: false }, async (err, profile) => {
    if (err || !profile) {
      return redirectWithOAuthError(res, 'Google authentication failed or was cancelled.');
    }

    try {
      const result = await handleGoogleProfile(profile);
      if (result.status === 'link_required') {
        res.cookie(OAUTH_LINK_COOKIE_NAME, result.linkToken, getShortCookieOptions());
        return res.redirect(
          `${getClientUrl()}/login?oauth=link_required&email=${encodeURIComponent(result.email)}`
        );
      }

      res.cookie(AUTH_COOKIE_NAME, result.token, getAuthCookieOptions());
      return res.redirect(`${getClientUrl()}/dashboard`);
    } catch (serviceError) {
      return redirectWithOAuthError(
        res,
        serviceError.message || 'Unable to complete Google sign-in.'
      );
    }
  })(req, res, next);
}

/**
 * POST /api/auth/google/link
 */
export async function linkGoogle(req, res, next) {
  try {
    const validated = linkGoogleSchema.parse(req.body);
    const linkToken = req.cookies?.[OAUTH_LINK_COOKIE_NAME];
    const { user, token } = await linkGoogleAccount({
      linkToken,
      password: validated.password,
    });

    res.clearCookie(OAUTH_LINK_COOKIE_NAME, { path: '/' });
    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
    res.status(200).json({
      message: 'Google account linked successfully.',
      user,
    });
  } catch (error) {
    next(error);
  }
}
