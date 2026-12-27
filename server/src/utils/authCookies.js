export const AUTH_COOKIE_NAME = 'devdesk_token';
export const OAUTH_STATE_COOKIE_NAME = 'devdesk_oauth_state';
export const OAUTH_LINK_COOKIE_NAME = 'devdesk_oauth_link';

const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const SHORT_MAX_AGE_MS = 10 * 60 * 1000;

/**
 * Cookie options for the primary JWT session cookie.
 */
export function getAuthCookieOptions() {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction,
    maxAge: SESSION_MAX_AGE_MS,
    path: '/',
  };
}

/**
 * Cookie options for short-lived OAuth state and account-linking cookies.
 */
export function getShortCookieOptions() {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction,
    maxAge: SHORT_MAX_AGE_MS,
    path: '/',
  };
}
