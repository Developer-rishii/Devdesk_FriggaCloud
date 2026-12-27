import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';

let configured = false;

/**
 * Configure Passport Google OAuth 2.0 strategy when credentials are present.
 */
export function configurePassport() {
  if (configured) return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

  const clientID = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const callbackURL =
    process.env.GOOGLE_CALLBACK_URL ||
    'http://localhost:5000/api/auth/google/callback';

  if (!clientID || !clientSecret) {
    return false;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID,
        clientSecret,
        callbackURL,
      },
      (_accessToken, _refreshToken, profile, done) => {
        const primaryEmail = profile.emails?.[0];
        const normalized = {
          googleId: profile.id,
          email: primaryEmail?.value?.toLowerCase() || '',
          emailVerified: Boolean(primaryEmail?.verified ?? profile._json?.email_verified),
          name: profile.displayName || 'DevDesk User',
          avatarUrl: profile.photos?.[0]?.value || '',
        };
        done(null, normalized);
      }
    )
  );

  configured = true;
  return true;
}

export default passport;
