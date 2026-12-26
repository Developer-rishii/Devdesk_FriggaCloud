import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import { EmailOtpGuard } from '../src/models/EmailOtpGuard.model.js';
import { LoginChallenge } from '../src/models/LoginChallenge.model.js';
import { User } from '../src/models/User.model.js';
import { mailService } from '../src/services/email.service.js';
import {
  createOAuthState,
  handleGoogleProfile,
  verifyOAuthState,
} from '../src/services/googleAuth.service.js';

let server;
const sentEmails = [];
const originalMail = {
  sendOtpEmail: mailService.sendOtpEmail,
  sendPasswordResetEmail: mailService.sendPasswordResetEmail,
  sendGoogleAccountNoticeEmail: mailService.sendGoogleAccountNoticeEmail,
  sendGoogleLoginNotification: mailService.sendGoogleLoginNotification,
};

before(async () => {
  await mongoose.connect(process.env.TEST_MONGODB_URI, {
    dbName: 'devdesk_unified_auth_test',
  });
  await Promise.all([
    User.init(),
    LoginChallenge.init(),
    EmailOtpGuard.init(),
  ]);

  mailService.sendOtpEmail = async (email, code, purpose) => {
    sentEmails.push({ type: 'otp', email, code, purpose });
  };
  mailService.sendPasswordResetEmail = async (email, resetUrl) => {
    sentEmails.push({ type: 'reset', email, resetUrl });
  };
  mailService.sendGoogleAccountNoticeEmail = async (email) => {
    sentEmails.push({ type: 'google-notice', email });
  };
  mailService.sendGoogleLoginNotification = async (email, name) => {
    sentEmails.push({ type: 'google-login', email, name });
  };

  server = app.listen(0);
});

beforeEach(async () => {
  sentEmails.length = 0;
  await Promise.all([
    User.deleteMany({}),
    LoginChallenge.deleteMany({}),
    EmailOtpGuard.deleteMany({}),
  ]);
});

after(async () => {
  Object.assign(mailService, originalMail);
  await mongoose.disconnect();
  await new Promise((resolve) => server.close(resolve));
});

test('forgot-password and reset-password update local user password and reject invalid/expired tokens', async () => {
  await User.create({
    name: 'Local Dev',
    email: 'local@example.com',
    password: 'oldPassword123',
    emailVerified: true,
    authProvider: 'local',
  });

  const forgotRes = await request(server)
    .post('/api/auth/forgot-password')
    .send({ email: 'local@example.com' });

  assert.equal(forgotRes.status, 200);
  assert.match(forgotRes.body.message, /instructions have been sent/i);

  const resetMail = sentEmails.find((m) => m.type === 'reset');
  assert.ok(resetMail);
  const token = new URL(resetMail.resetUrl).searchParams.get('token');
  assert.ok(token);

  const badReset = await request(server)
    .post('/api/auth/reset-password')
    .send({ token: 'invalid-token-value', password: 'newPassword123' });
  assert.equal(badReset.status, 400);

  const goodReset = await request(server)
    .post('/api/auth/reset-password')
    .send({ token, password: 'newPassword123' });
  assert.equal(goodReset.status, 200);

  const oldLogin = await request(server)
    .post('/api/auth/login')
    .send({ email: 'local@example.com', password: 'oldPassword123' });
  assert.equal(oldLogin.status, 401);

  const newLogin = await request(server)
    .post('/api/auth/login')
    .send({ email: 'local@example.com', password: 'newPassword123' });
  assert.equal(newLogin.status, 200);
  assert.ok(newLogin.body.challengeId);
});

test('forgot-password for Google-only account returns generic response without creating reset token', async () => {
  const googleUser = await User.create({
    name: 'Google Dev',
    email: 'googleonly@example.com',
    googleId: 'google-sub-123',
    authProvider: 'google',
    emailVerified: true,
  });

  const forgotRes = await request(server)
    .post('/api/auth/forgot-password')
    .send({ email: 'googleonly@example.com' });

  assert.equal(forgotRes.status, 200);
  assert.match(forgotRes.body.message, /instructions have been sent/i);

  const noticeMail = sentEmails.find((m) => m.type === 'google-notice');
  assert.ok(noticeMail);
  assert.equal(
    sentEmails.some((m) => m.type === 'reset'),
    false
  );

  const refreshed = await User.findById(googleUser._id).select(
    '+passwordResetTokenHash'
  );
  assert.equal(refreshed.passwordResetTokenHash, null);

  const passwordLogin = await request(server)
    .post('/api/auth/login')
    .send({ email: 'googleonly@example.com', password: 'anyPassword123' });
  assert.equal(passwordLogin.status, 401);
});

test('Google OAuth creates new verified user, reuses linked user, and allows protected /me access', async () => {
  const created = await handleGoogleProfile({
    googleId: 'google-uid-999',
    email: 'newgoogle@example.com',
    emailVerified: true,
    name: 'New Google User',
    avatarUrl: 'https://example.com/avatar.png',
  });

  assert.equal(created.status, 'authenticated');
  assert.equal(created.user.authProvider, 'google');
  assert.equal(created.user.emailVerified, true);
  assert.ok(created.token);

  const meRes = await request(server)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${created.token}`);
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.user.email, 'newgoogle@example.com');

  const returning = await handleGoogleProfile({
    googleId: 'google-uid-999',
    email: 'newgoogle@example.com',
    emailVerified: true,
    name: 'New Google User',
  });
  assert.equal(returning.status, 'authenticated');
  assert.equal(returning.user.id, created.user.id);
});

test('Google OAuth does not auto-link unlinked local email and requires explicit password linking', async () => {
  await User.create({
    name: 'Existing Local',
    email: 'existing@example.com',
    password: 'localSecret123',
    emailVerified: true,
    authProvider: 'local',
  });

  const conflict = await handleGoogleProfile({
    googleId: 'google-uid-link-1',
    email: 'existing@example.com',
    emailVerified: true,
    name: 'Existing Local',
  });

  assert.equal(conflict.status, 'link_required');
  assert.ok(conflict.linkToken);

  const badLink = await request(server)
    .post('/api/auth/google/link')
    .set('Cookie', [`devdesk_oauth_link=${conflict.linkToken}`])
    .set('Origin', 'http://localhost:5173')
    .send({ password: 'wrongPassword' });
  assert.equal(badLink.status, 401);

  const goodLink = await request(server)
    .post('/api/auth/google/link')
    .set('Cookie', [`devdesk_oauth_link=${conflict.linkToken}`])
    .set('Origin', 'http://localhost:5173')
    .send({ password: 'localSecret123' });
  assert.equal(goodLink.status, 200);
  assert.equal(goodLink.body.user.authProvider, 'both');
  assert.ok(
    goodLink.headers['set-cookie']?.some((c) => c.startsWith('devdesk_token='))
  );

  const linkedUser = await User.findOne({ email: 'existing@example.com' });
  assert.equal(linkedUser.googleId, 'google-uid-link-1');
  assert.equal(linkedUser.authProvider, 'both');
});

test('OAuth state validation rejects tampered state and callback redirects with error', async () => {
  const state = createOAuthState();
  assert.equal(verifyOAuthState(state, state), true);
  assert.equal(verifyOAuthState('tampered.state', state), false);

  process.env.GOOGLE_CLIENT_ID = 'test-client-id';
  process.env.GOOGLE_CLIENT_SECRET = 'test-client-secret';

  const res = await request(server)
    .get('/api/auth/google/callback?state=bad.state&code=123')
    .set('Cookie', [`devdesk_oauth_state=${state}`]);

  assert.equal(res.status, 302);
  assert.match(res.headers.location, /oauth=error/);
});

test('sparse unique index allows multiple local-only users without googleId', async () => {
  await User.create({
    name: 'Local One',
    email: 'one@example.com',
    password: 'password123',
    emailVerified: true,
  });
  await User.create({
    name: 'Local Two',
    email: 'two@example.com',
    password: 'password123',
    emailVerified: true,
  });

  const count = await User.countDocuments({
    email: { $in: ['one@example.com', 'two@example.com'] },
  });
  assert.equal(count, 2);
});
