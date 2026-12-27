import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import { Payment } from '../src/models/Payment.model.js';
import { Project } from '../src/models/Project.model.js';
import { Task } from '../src/models/Task.model.js';
import { TaskComment } from '../src/models/TaskComment.model.js';
import { EmailOtpGuard } from '../src/models/EmailOtpGuard.model.js';
import { LoginChallenge } from '../src/models/LoginChallenge.model.js';
import { User } from '../src/models/User.model.js';
import { mailService } from '../src/services/email.service.js';
import { setRazorpayClientForTest } from '../src/services/payment.service.js';
import { signToken } from '../src/utils/jwt.js';

let server;
let owner;
let member;
let outsider;
let project;
const sentOtpEmails = [];
const originalSendOtpEmail = mailService.sendOtpEmail;
const originalRazorpayKeyId = process.env.RAZORPAY_KEY_ID;
const originalRazorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;
const originalRazorpayWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
const recordedOrders = [];
let fakeOrderCounter = 1;

function signHmac(payload, secret) {
  return createHmac('sha256', secret).update(payload).digest('hex');
}

function auth(user) {
  return { Authorization: `Bearer ${signToken({ sub: user._id.toString() })}` };
}

before(async () => {
  assert.equal(process.env.NODE_ENV, 'test');
  assert.ok(process.env.TEST_MONGODB_URI);
  assert.equal(process.env.MONGODB_URI, process.env.TEST_MONGODB_URI);
  await mongoose.connect(process.env.TEST_MONGODB_URI);
  await Promise.all([
    User.init(),
    Project.init(),
    Task.init(),
    TaskComment.init(),
    LoginChallenge.init(),
    EmailOtpGuard.init(),
    Payment.init(),
  ]);
  process.env.RAZORPAY_KEY_ID = 'rzp_test_integration_key';
  process.env.RAZORPAY_KEY_SECRET = 'test_razorpay_key_secret';
  process.env.RAZORPAY_WEBHOOK_SECRET = 'test_razorpay_webhook_secret';
  setRazorpayClientForTest({
    orders: {
      create: async (payload) => {
        recordedOrders.push(payload);
        return { id: `order_test_${fakeOrderCounter++}`, ...payload };
      },
    },
  });
  mailService.sendOtpEmail = async (email, code, purpose) => {
    sentOtpEmails.push({ email, code, purpose });
  };
  server = app.listen(0);
});

beforeEach(async () => {
  await Promise.all([
    Task.deleteMany({}),
    TaskComment.deleteMany({}),
    LoginChallenge.deleteMany({}),
    EmailOtpGuard.deleteMany({}),
    Payment.deleteMany({}),
    Project.deleteMany({}),
    User.deleteMany({}),
  ]);
  recordedOrders.length = 0;
  owner = await User.create({
    name: 'Integration Owner',
    email: 'owner@example.com',
    password: 'safe-password-1',
    emailVerified: true,
  });
  member = await User.create({
    name: 'Integration Member',
    email: 'member@example.com',
    password: 'safe-password-2',
    emailVerified: true,
  });
  outsider = await User.create({
    name: 'Integration Outsider',
    email: 'outsider@example.com',
    password: 'safe-password-3',
    emailVerified: true,
  });
  sentOtpEmails.length = 0;
  project = await Project.create({
    name: 'Integration Project',
    owner: owner._id,
    members: [member._id],
  });
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await Promise.all([
    Task.deleteMany({}),
    TaskComment.deleteMany({}),
    LoginChallenge.deleteMany({}),
    EmailOtpGuard.deleteMany({}),
    Payment.deleteMany({}),
    Project.deleteMany({}),
    User.deleteMany({}),
  ]);
  setRazorpayClientForTest(null);
  if (originalRazorpayKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
  else process.env.RAZORPAY_KEY_ID = originalRazorpayKeyId;
  if (originalRazorpayKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
  else process.env.RAZORPAY_KEY_SECRET = originalRazorpayKeySecret;
  if (originalRazorpayWebhookSecret === undefined) delete process.env.RAZORPAY_WEBHOOK_SECRET;
  else process.env.RAZORPAY_WEBHOOK_SECRET = originalRazorpayWebhookSecret;
  mailService.sendOtpEmail = originalSendOtpEmail;
  await mongoose.disconnect();
});

test('register, login, invalid credentials, and protected current-user API use MongoDB', async () => {
  const registration = await request(server).post('/api/auth/register').send({
    name: 'New User',
    email: 'new@example.com',
    password: 'strong-pass-123',
  });
  assert.equal(registration.status, 202);
  assert.ok(registration.body.challengeId);
  assert.equal(registration.body.token, undefined);
  assert.equal(registration.headers['set-cookie'], undefined);
  assert.equal(await User.findOne({ email: 'new@example.com' }), null);
  assert.equal(sentOtpEmails.at(-1).email, 'new@example.com');
  const registrationVerified = await request(server)
    .post('/api/auth/register/verify')
    .send({
      challengeId: registration.body.challengeId,
      code: sentOtpEmails.at(-1).code,
    });
  assert.equal(registrationVerified.status, 200);
  assert.equal(registrationVerified.body.token, undefined);
  assert.equal(registrationVerified.body.user.emailVerified, true);
  assert.ok(registrationVerified.headers['set-cookie']);

  const storedUser = await User.findOne({ email: 'new@example.com' }).select(
    '+password',
  );
  assert.ok(storedUser.password);
  assert.notEqual(storedUser.password, 'strong-pass-123');

  await EmailOtpGuard.updateOne(
    { email: 'new@example.com' },
    { $set: { lastSentAt: new Date(Date.now() - 61_000) } },
  );
  const login = await request(server).post('/api/auth/login').send({
    email: 'new@example.com',
    password: 'strong-pass-123',
  });
  assert.equal(login.status, 200);
  assert.ok(login.body.challengeId);
  assert.equal(login.body.token, undefined);
  assert.equal(login.headers['set-cookie'], undefined);
  assert.equal(sentOtpEmails.at(-1).email, 'new@example.com');
  const verified = await request(server).post('/api/auth/login/verify').send({
    challengeId: login.body.challengeId,
    code: sentOtpEmails.at(-1).code,
  });
  assert.equal(verified.status, 200);
  assert.equal(verified.body.token, undefined);
  assert.ok(verified.headers['set-cookie']);

  const invalidLogin = await request(server).post('/api/auth/login').send({
    email: 'new@example.com',
    password: 'incorrect-pass',
  });
  assert.equal(invalidLogin.status, 401);

  const protectedResponse = await request(server)
    .get('/api/auth/me')
    .set(auth(storedUser));
  assert.equal(protectedResponse.status, 200);
  assert.equal(protectedResponse.body.user.email, 'new@example.com');

  const cookieSession = registrationVerified.headers['set-cookie'][0];
  const refreshed = await request(server)
    .get('/api/auth/me')
    .set('Cookie', cookieSession);
  assert.equal(refreshed.status, 200);
  assert.equal(refreshed.body.user.email, 'new@example.com');

  const logout = await request(server)
    .post('/api/auth/logout')
    .set('Origin', 'http://localhost:5173')
    .set('Cookie', cookieSession);
  assert.equal(logout.status, 200);
  assert.ok(logout.headers['set-cookie']?.some((cookie) => cookie.includes('devdesk_token=;')));
});

test('login OTP limits attempts, expires, and cannot be replayed', async () => {
  const passwordLogin = await request(server).post('/api/auth/login').send({
    email: owner.email,
    password: 'safe-password-1',
  });
  assert.equal(passwordLogin.status, 200);
  let delivered = sentOtpEmails.at(-1);
  assert.equal(delivered.email, owner.email);

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const invalid = await request(server)
      .post('/api/auth/login/verify')
      .send({
        challengeId: passwordLogin.body.challengeId,
        code: delivered.code === '000000' ? '000001' : '000000',
      });
    assert.equal(invalid.status, 400);
  }
  await EmailOtpGuard.updateOne(
    { email: owner.email },
    { $set: { lastSentAt: new Date(Date.now() - 61_000) } },
  );
  const replacementLogin = await request(server).post('/api/auth/login').send({
    email: owner.email,
    password: 'safe-password-1',
  });
  assert.equal(replacementLogin.status, 200);
  delivered = sentOtpEmails.at(-1);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const invalid = await request(server)
      .post('/api/auth/login/verify')
      .send({
        challengeId: replacementLogin.body.challengeId,
        code: delivered.code === '000000' ? '000001' : '000000',
      });
    assert.equal(invalid.status, 400);
  }
  const lockout = await request(server)
    .post('/api/auth/login/verify')
    .send({
      challengeId: replacementLogin.body.challengeId,
      code: delivered.code === '000000' ? '000001' : '000000',
    });
  assert.equal(lockout.status, 429);
  const lockedOut = await request(server)
    .post('/api/auth/login/verify')
    .send({
      challengeId: replacementLogin.body.challengeId,
      code: delivered.code,
    });
  assert.equal(lockedOut.status, 429);

  await EmailOtpGuard.updateOne(
    { email: owner.email },
    {
      $set: {
        failedAttempts: 0,
        lockedUntil: null,
        lastSentAt: new Date(Date.now() - 61_000),
      },
    },
  );
  const expiredLogin = await request(server).post('/api/auth/login').send({
    email: owner.email,
    password: 'safe-password-1',
  });
  await LoginChallenge.updateOne(
    { challengeId: expiredLogin.body.challengeId },
    { $set: { expiresAt: new Date(Date.now() - 1) } },
  );
  const expired = await request(server)
    .post('/api/auth/login/verify')
    .send({
      challengeId: expiredLogin.body.challengeId,
      code: sentOtpEmails.at(-1).code,
    });
  assert.equal(expired.status, 400);

    await EmailOtpGuard.updateOne(
      { email: owner.email },
      { $set: { lastSentAt: new Date(Date.now() - 61_000) } },
    );
  const validLogin = await request(server).post('/api/auth/login').send({
    email: owner.email,
    password: 'safe-password-1',
  });
  const validBody = {
    challengeId: validLogin.body.challengeId,
    code: sentOtpEmails.at(-1).code,
  };
  const success = await request(server)
    .post('/api/auth/login/verify')
    .send(validBody);
  assert.equal(success.status, 200);
  const replay = await request(server)
    .post('/api/auth/login/verify')
    .send(validBody);
  assert.equal(replay.status, 400);
});

test('registration OTP resend limits and unverified re-registration defer credential changes', async () => {
  const legacyUnverified = await User.create({
    name: 'Existing Unverified',
    email: 'pending@example.com',
    password: 'legacy-password-4',
    emailVerified: false,
  });
  const first = await request(server).post('/api/auth/register').send({
    name: 'Unverified First',
    email: 'pending@example.com',
    password: 'first-password-1',
  });
  assert.equal(first.status, 202);
  const firstCode = sentOtpEmails.at(-1).code;
  const firstChallenge = await LoginChallenge.findOne({
    challengeId: first.body.challengeId,
  });
  assert.notEqual(firstChallenge.codeHash, firstCode);
  assert.equal(firstChallenge.pendingName, 'Unverified First');
  assert.ok(firstChallenge.pendingPasswordHash);
  assert.notEqual(firstChallenge.pendingPasswordHash, 'first-password-1');
  const unchanged = await User.findById(legacyUnverified._id).select('+password');
  assert.equal(unchanged.name, 'Existing Unverified');
  assert.equal(await unchanged.comparePassword('legacy-password-4'), true);

  const tooSoon = await request(server).post('/api/auth/register').send({
    name: 'Unverified Second',
    email: 'pending@example.com',
    password: 'second-password-2',
  });
  assert.equal(tooSoon.status, 429);

  let replacement;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    await EmailOtpGuard.updateOne(
      { email: 'pending@example.com' },
      { $set: { lastSentAt: new Date(Date.now() - 61_000) } },
    );
    replacement = await request(server).post('/api/auth/register').send({
      name: 'Verified Owner',
      email: 'pending@example.com',
      password: 'verified-password-3',
    });
    assert.equal(replacement.status, 202);
  }
  assert.equal(sentOtpEmails.length, 5);
  await EmailOtpGuard.updateOne(
    { email: 'pending@example.com' },
    { $set: { lastSentAt: new Date(Date.now() - 61_000) } },
  );
  const overLimit = await request(server).post('/api/auth/register').send({
    name: 'Too Many',
    email: 'pending@example.com',
    password: 'too-many-password',
  });
  assert.equal(overLimit.status, 429);

  const oldChallenge = await request(server)
    .post('/api/auth/register/verify')
    .send({ challengeId: first.body.challengeId, code: firstCode });
  assert.equal(oldChallenge.status, 400);
  const stillUnchanged = await User.findById(legacyUnverified._id);
  assert.equal(stillUnchanged.name, 'Existing Unverified');
  const verified = await request(server)
    .post('/api/auth/register/verify')
    .send({
      challengeId: replacement.body.challengeId,
      code: sentOtpEmails.at(-1).code,
    });
  assert.equal(verified.status, 200);
  assert.equal(verified.body.user.name, 'Verified Owner');
  const account = await User.findOne({ email: 'pending@example.com' }).select(
    '+password',
  );
  assert.equal(await account.comparePassword('verified-password-3'), true);
  assert.equal(await account.comparePassword('first-password-1'), false);
});

test('cookie sessions require verified email and valid Origin for unsafe requests', async () => {
  const unverified = await User.create({
    name: 'Unverified Existing',
    email: 'unverified-existing@example.com',
    password: 'safe-password-4',
  });
  const oldSession = await request(server)
    .get('/api/dashboard')
    .set('Cookie', `devdesk_token=${signToken({ sub: unverified._id.toString() })}`);
  assert.equal(oldSession.status, 403);

  const cookie = `devdesk_token=${signToken({ sub: owner._id.toString() })}`;
  const missingOrigin = await request(server)
    .post('/api/projects')
    .set('Cookie', cookie)
    .send({ name: 'CSRF blocked project' });
  assert.equal(missingOrigin.status, 403);
  const foreignOrigin = await request(server)
    .post('/api/projects')
    .set('Cookie', cookie)
    .set('Origin', 'https://attacker.example')
    .send({ name: 'CSRF blocked project' });
  assert.equal(foreignOrigin.status, 403);
  const allowedOrigin = await request(server)
    .post('/api/projects')
    .set('Cookie', cookie)
    .set('Origin', 'http://localhost:5173')
    .send({ name: 'Allowed project' });
  assert.equal(allowedOrigin.status, 201);
});

test('project create/update and task assignment/status persist to MongoDB', async () => {
  const createdProject = await request(server)
    .post('/api/projects')
    .set(auth(owner))
    .send({ name: 'Created Project', description: 'API project' });
  assert.equal(createdProject.status, 201);

  const updatedProject = await request(server)
    .put(`/api/projects/${createdProject.body.project.id}`)
    .set(auth(owner))
    .send({ status: 'active', progress: 35 });
  assert.equal(updatedProject.status, 200);
  assert.equal(updatedProject.body.project.progress, 35);

  const createdTask = await request(server)
    .post('/api/tasks')
    .set(auth(owner))
    .send({
      title: 'Integration task',
      project: project._id.toString(),
      assignedTo: member._id.toString(),
      priority: 'High',
      dueDate: '2026-12-31T00:00:00.000Z',
    });
  assert.equal(createdTask.status, 201);

  const taskId = createdTask.body.task.id;
  assert.equal(
    (await Task.findById(taskId)).assignedTo.toString(),
    member._id.toString(),
  );

  const status = await request(server)
    .patch(`/api/tasks/${taskId}/status`)
    .set(auth(member))
    .send({ status: 'In Progress' });
  assert.equal(status.status, 200);
  assert.equal((await Task.findById(taskId)).status, 'In Progress');

  const edit = await request(server)
    .put(`/api/tasks/${taskId}`)
    .set(auth(owner))
    .send({ title: 'Updated integration task' });
  assert.equal(edit.status, 200);
  assert.equal((await Task.findById(taskId)).title, 'Updated integration task');
});

test('search, filters, and project assignment checks run against MongoDB', async () => {
  await Task.create([
    {
      title: 'Fix login redirect',
      project: project._id,
      createdBy: owner._id,
      assignedTo: member._id,
      priority: 'Critical',
      status: 'In Progress',
    },
    {
      title: 'Add settings page',
      project: project._id,
      createdBy: owner._id,
      priority: 'Low',
      status: 'Todo',
    },
  ]);

  const filtered = await request(server)
    .get('/api/tasks')
    .set(auth(member))
    .query({
      search: 'login',
      status: 'In Progress',
      priority: 'Critical',
      assignedTo: member._id.toString(),
      project: project._id.toString(),
    });
  assert.equal(filtered.status, 200);
  assert.equal(filtered.body.tasks.length, 1);
  assert.equal(filtered.body.tasks[0].title, 'Fix login redirect');

  const literalRegex = await request(server)
    .get('/api/tasks')
    .set(auth(owner))
    .query({ search: '[' });
  assert.equal(literalRegex.status, 200);
  assert.deepEqual(literalRegex.body.tasks, []);

  const invalidProject = await request(server)
    .get('/api/tasks')
    .set(auth(owner))
    .query({ project: 'not-an-object-id' });
  assert.equal(invalidProject.status, 400);
});

test('protected APIs and project/task modification reject unauthorized users', async () => {
  const task = await Task.create({
    title: 'Owner task',
    project: project._id,
    createdBy: owner._id,
  });

  const unauthorizedList = await request(server).get('/api/tasks');
  assert.equal(unauthorizedList.status, 401);

  const hiddenProject = await request(server)
    .get(`/api/projects/${project._id}`)
    .set(auth(outsider));
  assert.equal(hiddenProject.status, 404);

  const forbiddenProjectEdit = await request(server)
    .put(`/api/projects/${project._id}`)
    .set(auth(member))
    .send({ name: 'Unauthorized name' });
  assert.equal(forbiddenProjectEdit.status, 403);

  const forbiddenTaskEdit = await request(server)
    .put(`/api/tasks/${task._id}`)
    .set(auth(member))
    .send({ title: 'Unauthorized title' });
  assert.equal(forbiddenTaskEdit.status, 403);
  assert.equal((await Task.findById(task._id)).title, 'Owner task');
});

test('task owner serialization and project deletion preserve relationships safely', async () => {
  const task = await Task.create({
    title: 'Related task',
    project: project._id,
    createdBy: owner._id,
  });

  const details = await request(server)
    .get(`/api/tasks/${task._id}`)
    .set(auth(owner));
  assert.equal(details.status, 200);
  assert.equal(details.body.task.project.owner.id, owner._id.toString());

  const deletedProject = await request(server)
    .delete(`/api/projects/${project._id}`)
    .set(auth(owner));
  assert.equal(deletedProject.status, 409);
  assert.ok(await Project.findById(project._id));
  assert.ok(await Task.findById(task._id));
});

test('project members can add and list comments; only authors can delete them', async () => {
  const task = await Task.create({
    title: 'Commented task',
    project: project._id,
    createdBy: owner._id,
  });

  const added = await request(server)
    .post(`/api/tasks/${task._id}/comments`)
    .set(auth(member))
    .send({ body: '  I am working on this.  ' });
  assert.equal(added.status, 201);
  assert.equal(added.body.comment.body, 'I am working on this.');
  assert.equal(added.body.comment.author.id, member._id.toString());

  const listed = await request(server)
    .get(`/api/tasks/${task._id}/comments`)
    .set(auth(owner));
  assert.equal(listed.status, 200);
  assert.equal(listed.body.comments.length, 1);

  const forbidden = await request(server)
    .delete(`/api/comments/${added.body.comment.id}`)
    .set(auth(owner));
  assert.equal(forbidden.status, 403);
  assert.ok(await TaskComment.findById(added.body.comment.id));

  const deleted = await request(server)
    .delete(`/api/comments/${added.body.comment.id}`)
    .set(auth(member));
  assert.equal(deleted.status, 204);
  assert.equal(await TaskComment.findById(added.body.comment.id), null);
});

test('comments reject empty/oversized bodies and enforce task/project access and IDs', async () => {
  const task = await Task.create({
    title: 'Comment access task',
    project: project._id,
    createdBy: owner._id,
  });

  const empty = await request(server)
    .post(`/api/tasks/${task._id}/comments`)
    .set(auth(member))
    .send({ body: '   ' });
  const oversized = await request(server)
    .post(`/api/tasks/${task._id}/comments`)
    .set(auth(member))
    .send({ body: 'x'.repeat(2001) });
  const invalidTaskId = await request(server)
    .get('/api/tasks/not-an-object-id/comments')
    .set(auth(owner));
  const missingTask = await request(server)
    .get('/api/tasks/707f1f77bcf86cd799439099/comments')
    .set(auth(owner));
  const inaccessible = await request(server)
    .get(`/api/tasks/${task._id}/comments`)
    .set(auth(outsider));

  assert.equal(empty.status, 400);
  assert.equal(oversized.status, 400);
  assert.equal(invalidTaskId.status, 400);
  assert.equal(missingTask.status, 404);
  assert.equal(inaccessible.status, 403);
});

test('comment deletion validates IDs and task deletion cascades its comments', async () => {
  const task = await Task.create({
    title: 'Comment cascade task',
    project: project._id,
    createdBy: owner._id,
  });
  const comment = await TaskComment.create({
    task: task._id,
    author: owner._id,
    body: 'Remove with task',
  });

  const invalidId = await request(server)
    .delete('/api/comments/bad-id')
    .set(auth(owner));
  const missing = await request(server)
    .delete('/api/comments/707f1f77bcf86cd799439099')
    .set(auth(owner));
  assert.equal(invalidId.status, 400);
  assert.equal(missing.status, 404);

  const deletedTask = await request(server)
    .delete(`/api/tasks/${task._id}`)
    .set(auth(owner));
  assert.equal(deletedTask.status, 204);
  assert.equal(await TaskComment.findById(comment._id), null);
});

test('payment endpoints require authentication and enforce server-side INR catalog pricing', async () => {
  const unauthOrder = await request(server)
    .post('/api/payments/orders')
    .send({ planId: 'pro', billingCycle: 'monthly' });
  const unauthVerify = await request(server)
    .post('/api/payments/verify')
    .send({
      razorpay_order_id: 'order_1',
      razorpay_payment_id: 'pay_1',
      razorpay_signature: 'sig_1',
    });
  const unauthHistory = await request(server).get('/api/payments/history');

  assert.equal(unauthOrder.status, 401);
  assert.equal(unauthVerify.status, 401);
  assert.equal(unauthHistory.status, 401);

  const cases = [
    { planId: 'pro', billingCycle: 'monthly', amount: 99900 },
    { planId: 'pro', billingCycle: 'yearly', amount: 958800 },
    { planId: 'enterprise', billingCycle: 'monthly', amount: 249900 },
    { planId: 'enterprise', billingCycle: 'yearly', amount: 2398800 },
  ];

  for (const testCase of cases) {
    const res = await request(server)
      .post('/api/payments/orders')
      .set(auth(owner))
      .send({
        planId: testCase.planId,
        billingCycle: testCase.billingCycle,
        amount: 100, // client-supplied price must be ignored
      });
    assert.equal(res.status, 201);
    assert.equal(res.body.order.amount, testCase.amount);
    assert.equal(res.body.order.currency, 'INR');
    assert.equal(recordedOrders.at(-1).amount, testCase.amount);
    assert.equal(recordedOrders.at(-1).currency, 'INR');
  }
});

test('checkout verification validates HMAC, activates plan, and webhooks stay idempotent across capture/fail/refund', async () => {
  const created = await request(server)
    .post('/api/payments/orders')
    .set(auth(owner))
    .send({ planId: 'pro', billingCycle: 'monthly' });
  assert.equal(created.status, 201);
  const orderId = created.body.order.id;
  const paymentId = 'pay_test_capture_1';

  const badVerify = await request(server)
    .post('/api/payments/verify')
    .set(auth(owner))
    .send({
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: 'invalid_signature',
    });
  assert.equal(badVerify.status, 400);
  const stillStarter = await User.findById(owner._id);
  assert.equal(stillStarter.plan, 'starter');

  const validSig = signHmac(
    `${orderId}|${paymentId}`,
    process.env.RAZORPAY_KEY_SECRET,
  );
  const goodVerify = await request(server)
    .post('/api/payments/verify')
    .set(auth(owner))
    .send({
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: validSig,
    });
  assert.equal(goodVerify.status, 200);
  assert.equal(goodVerify.body.user.plan, 'pro');
  assert.ok(goodVerify.body.user.planExpiresAt);
  const firstExpiry = new Date(goodVerify.body.user.planExpiresAt).getTime();

  // Bad webhook signature must be rejected
  const captureRaw = JSON.stringify({
    event: 'payment.captured',
    payload: { payment: { entity: { id: paymentId, order_id: orderId } } },
  });
  const badWebhook = await request(server)
    .post('/api/payments/webhook')
    .set('Content-Type', 'application/json')
    .set('x-razorpay-signature', 'wrong_webhook_sig')
    .send(captureRaw);
  assert.equal(badWebhook.status, 400);

  // Duplicate payment.captured webhook must be idempotent
  const dupWebhook = await request(server)
    .post('/api/payments/webhook')
    .set('Content-Type', 'application/json')
    .set(
      'x-razorpay-signature',
      signHmac(captureRaw, process.env.RAZORPAY_WEBHOOK_SECRET),
    )
    .send(captureRaw);
  assert.equal(dupWebhook.status, 200);
  const afterDupUser = await User.findById(owner._id);
  assert.equal(new Date(afterDupUser.planExpiresAt).getTime(), firstExpiry);
  assert.equal(await Payment.countDocuments({ razorpayOrderId: orderId }), 1);

  // payment.failed on a separate order marks it failed without changing active plan
  const failOrder = await request(server)
    .post('/api/payments/orders')
    .set(auth(owner))
    .send({ planId: 'enterprise', billingCycle: 'yearly' });
  const failRaw = JSON.stringify({
    event: 'payment.failed',
    payload: {
      payment: {
        entity: {
          id: 'pay_test_fail_1',
          order_id: failOrder.body.order.id,
          error_description: 'Bank declined',
        },
      },
    },
  });
  const failWebhook = await request(server)
    .post('/api/payments/webhook')
    .set('Content-Type', 'application/json')
    .set(
      'x-razorpay-signature',
      signHmac(failRaw, process.env.RAZORPAY_WEBHOOK_SECRET),
    )
    .send(failRaw);
  assert.equal(failWebhook.status, 200);
  const failedRecord = await Payment.findOne({
    razorpayOrderId: failOrder.body.order.id,
  });
  assert.equal(failedRecord.status, 'failed');
  assert.equal((await User.findById(owner._id)).plan, 'pro');

  // refund.processed downgrades active paid user back to starter
  const refundRaw = JSON.stringify({
    event: 'refund.processed',
    payload: {
      refund: { entity: { id: 'rfnd_test_1', payment_id: paymentId } },
    },
  });
  const refundWebhook = await request(server)
    .post('/api/payments/webhook')
    .set('Content-Type', 'application/json')
    .set(
      'x-razorpay-signature',
      signHmac(refundRaw, process.env.RAZORPAY_WEBHOOK_SECRET),
    )
    .send(refundRaw);
  assert.equal(refundWebhook.status, 200);
  const refundedUser = await User.findById(owner._id);
  assert.equal(refundedUser.plan, 'starter');
  assert.equal(refundedUser.planExpiresAt, null);

  const history = await request(server)
    .get('/api/payments/history')
    .set(auth(owner));
  assert.equal(history.status, 200);
  assert.equal(history.body.payments.length, 2);
});

test('plan limits enforce starter project/member caps and unlock on pro plan', async () => {
  // Starter already owns 1 project (created in beforeEach). Add 2 more -> allowed.
  for (let i = 2; i <= 3; i += 1) {
    const res = await request(server)
      .post('/api/projects')
      .set(auth(owner))
      .send({ name: `Starter Project ${i}` });
    assert.equal(res.status, 201);
  }
  // 4th project exceeds Starter limit (3)
  const blockedProject = await request(server)
    .post('/api/projects')
    .set(auth(owner))
    .send({ name: 'Starter Project 4' });
  assert.equal(blockedProject.status, 403);

  // Starter member limit is 5 entries in Project.members (owner not counted).
  // `project` already has 1 member (`member`). Add 4 more -> allowed.
  const extraUsers = [];
  for (let i = 1; i <= 5; i += 1) {
    extraUsers.push(
      await User.create({
        name: `Extra ${i}`,
        email: `extra${i}@example.com`,
        password: 'safe-password-x',
        emailVerified: true,
      }),
    );
  }
  for (let i = 0; i < 4; i += 1) {
    const res = await request(server)
      .post(`/api/projects/${project._id}/members`)
      .set(auth(owner))
      .send({ email: extraUsers[i].email });
    assert.equal(res.status, 200);
  }
  // 6th member is rejected
  const blockedMember = await request(server)
    .post(`/api/projects/${project._id}/members`)
    .set(auth(owner))
    .send({ email: extraUsers[4].email });
  assert.equal(blockedMember.status, 403);

  // Upgrade owner to Pro -> 4th project and 6th member both allowed
  await User.findByIdAndUpdate(owner._id, {
    $set: {
      plan: 'pro',
      billingCycle: 'monthly',
      planExpiresAt: new Date(Date.now() + 86400000),
    },
  });
  const proProject = await request(server)
    .post('/api/projects')
    .set(auth(owner))
    .send({ name: 'Pro Project 4' });
  assert.equal(proProject.status, 201);

  const proMember = await request(server)
    .post(`/api/projects/${project._id}/members`)
    .set(auth(owner))
    .send({ email: extraUsers[4].email });
  assert.equal(proMember.status, 200);
});
