import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import bcrypt from 'bcrypt';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key';
process.env.JWT_EXPIRES_IN = '1h';

const { default: app } = await import('../src/app.js');
const { EmailOtpGuard } = await import('../src/models/EmailOtpGuard.model.js');
const { LoginChallenge } = await import('../src/models/LoginChallenge.model.js');
const { User } = await import('../src/models/User.model.js');
const { mailService } = await import('../src/services/email.service.js');

let server;
const usersStore = new Map();
const challengesStore = new Map();
const guardsStore = new Map();
let deliveredCode;
let nextId = 1;

function createUserRecord({
  name,
  email,
  password,
  role = 'developer',
  emailVerified = false,
}) {
  const id = `507f1f77bcf86cd7994390${String(nextId++).padStart(2, '0')}`;
  const record = {
    _id: id,
    name,
    email,
    password,
    role,
    emailVerified,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    comparePassword(candidate) {
      return bcrypt.compare(candidate, this.password);
    },
    toSafeObject() {
      return {
        id: this._id,
        name: this.name,
        email: this.email,
        role: this.role,
        emailVerified: this.emailVerified,
        createdAt: this.createdAt,
      };
    },
    async save() {
      usersStore.set(this.email, this);
      return this;
    },
  };
  return record;
}

const originalFindOne = User.findOne;
const originalCreate = User.create;
const originalFindById = User.findById;
const originalCreateWithPasswordHash = User.createWithPasswordHash;
const originalChallengeDeleteMany = LoginChallenge.deleteMany;
const originalChallengeCreate = LoginChallenge.create;
const originalChallengeFindOne = LoginChallenge.findOne;
const originalChallengeDeleteOne = LoginChallenge.deleteOne;
const originalChallengeUpdateOne = LoginChallenge.updateOne;
const originalChallengeFindOneAndDelete = LoginChallenge.findOneAndDelete;
const originalSendOtpEmail = mailService.sendOtpEmail;
const originalGuardUpdateOne = EmailOtpGuard.updateOne;
const originalGuardFindOneAndUpdate = EmailOtpGuard.findOneAndUpdate;
const originalGuardFindOne = EmailOtpGuard.findOne;

before(() => {
  User.findOne = (query) => {
    const found = usersStore.get(query.email) || null;
    const result = Promise.resolve(found);
    result.select = () => Promise.resolve(found);
    return result;
  };

  User.create = async ({ name, email, password, role }) => {
    if (usersStore.has(email)) {
      const err = new Error('Duplicate key');
      err.code = 11000;
      throw err;
    }
    const hashedPassword = await bcrypt.hash(password, 4);
    const record = createUserRecord({
      name,
      email,
      password: hashedPassword,
      role,
    });
    usersStore.set(email, record);
    return record;
  };

  User.findById = (id) => {
    const found = [...usersStore.values()].find((user) => user._id === id) || null;
    const result = Promise.resolve(found);
    result.select = () => Promise.resolve(found);
    return result;
  };

  User.createWithPasswordHash = async (values) => {
    const user = createUserRecord(values);
    usersStore.set(user.email, user);
    return user;
  };

  LoginChallenge.deleteMany = async ({ email }) => {
    for (const [challengeId, challenge] of challengesStore) {
      if (challenge.email === email) challengesStore.delete(challengeId);
    }
  };
  LoginChallenge.create = async (challenge) => {
    const saved = {
      ...challenge,
      _id: challenge.challengeId,
      attempts: 0,
    };
    challengesStore.set(challenge.challengeId, saved);
    return saved;
  };
  LoginChallenge.findOne = async ({ challengeId, purpose }) => {
    const challenge = challengesStore.get(challengeId);
    return challenge && (!purpose || challenge.purpose === purpose)
      ? challenge
      : null;
  };
  LoginChallenge.deleteOne = async ({ challengeId, _id }) =>
    challengesStore.delete(challengeId || _id);
  LoginChallenge.updateOne = async ({ challengeId }, update) => {
    const challenge = challengesStore.get(challengeId);
    if (challenge) challenge.attempts += update.$inc.attempts;
  };
  LoginChallenge.findOneAndDelete = async ({ challengeId, _id, codeHash }) => {
    const challenge = challengesStore.get(challengeId);
    const found = challenge || [...challengesStore.values()].find((item) => item._id === _id);
    if (found?.codeHash !== codeHash) return null;
    challengesStore.delete(found.challengeId);
    return found;
  };
  mailService.sendOtpEmail = async (_email, code) => {
    deliveredCode = code;
  };
  EmailOtpGuard.updateOne = async ({ email }, update) => {
    let guard = guardsStore.get(email);
    if (!guard) {
      guard = {
        email,
        failedAttempts: 0,
        lockedUntil: null,
        lastSentAt: null,
        sendCount: 0,
        save: async function save() {
          guardsStore.set(email, this);
        },
      };
      guardsStore.set(email, guard);
    }
    if (Array.isArray(update)) {
      guard.failedAttempts += 1;
      if (guard.failedAttempts >= 5) {
        guard.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
    }
  };
  EmailOtpGuard.findOneAndUpdate = async ({ email }) => {
    const guard = guardsStore.get(email);
    guard.lastSentAt = new Date();
    guard.sendCount += 1;
    return guard;
  };
  EmailOtpGuard.findOne = async ({ email }) => guardsStore.get(email) || null;

  server = app.listen(0);
});

beforeEach(() => {
  usersStore.clear();
  challengesStore.clear();
  guardsStore.clear();
  deliveredCode = undefined;
});

after((done) => {
  User.findOne = originalFindOne;
  User.create = originalCreate;
  User.findById = originalFindById;
  User.createWithPasswordHash = originalCreateWithPasswordHash;
  LoginChallenge.deleteMany = originalChallengeDeleteMany;
  LoginChallenge.create = originalChallengeCreate;
  LoginChallenge.findOne = originalChallengeFindOne;
  LoginChallenge.deleteOne = originalChallengeDeleteOne;
  LoginChallenge.updateOne = originalChallengeUpdateOne;
  LoginChallenge.findOneAndDelete = originalChallengeFindOneAndDelete;
  mailService.sendOtpEmail = originalSendOtpEmail;
  EmailOtpGuard.updateOne = originalGuardUpdateOne;
  EmailOtpGuard.findOneAndUpdate = originalGuardFindOneAndUpdate;
  EmailOtpGuard.findOne = originalGuardFindOne;
  server.close(done);
});

test('POST /api/auth/register sends a code without creating a session until verified', async () => {
  const response = await request(server).post('/api/auth/register').send({
    name: 'Rushikesh Sawarkar',
    email: 'rushi@example.com',
    password: 'password123',
  });

  assert.equal(response.status, 202);
  assert.ok(response.body.challengeId);
  assert.equal(response.body.user, undefined);
  assert.equal(response.body.token, undefined);
  assert.equal(response.headers['set-cookie'], undefined);
  assert.equal(usersStore.has('rushi@example.com'), false);

  const verified = await request(server)
    .post('/api/auth/register/verify')
    .send({ challengeId: response.body.challengeId, code: deliveredCode });
  assert.equal(verified.status, 200);
  assert.equal(verified.body.user.name, 'Rushikesh Sawarkar');
  assert.equal(verified.body.user.email, 'rushi@example.com');
  assert.equal(verified.body.user.emailVerified, true);
  assert.equal(verified.body.token, undefined);
  assert.ok(
    verified.headers['set-cookie']?.some((c) => c.startsWith('devdesk_token=')),
  );
});

test('POST /api/auth/register rejects invalid inputs', async () => {
  const response = await request(server).post('/api/auth/register').send({
    name: '',
    email: 'not-an-email',
    password: '123',
  });

  assert.equal(response.status, 400);
  assert.ok(Array.isArray(response.body.errors));
});

test('register and login reject passwords longer than bcrypt’s 72-byte limit', async () => {
  const password = '😀'.repeat(19);

  const registration = await request(server).post('/api/auth/register').send({
    name: 'Long Password',
    email: 'long-password@example.com',
    password,
  });
  assert.equal(registration.status, 400);

  const login = await request(server).post('/api/auth/login').send({
    email: 'long-password@example.com',
    password,
  });
  assert.equal(login.status, 400);
});

test('POST /api/auth/register prevents duplicate email registration', async () => {
  const registration = await request(server).post('/api/auth/register').send({
    name: 'First User',
    email: 'dup@example.com',
    password: 'password123',
  });
  await request(server).post('/api/auth/register/verify').send({
    challengeId: registration.body.challengeId,
    code: deliveredCode,
  });

  const duplicate = await request(server).post('/api/auth/register').send({
    name: 'Second User',
    email: 'dup@example.com',
    password: 'password123',
  });

  assert.equal(duplicate.status, 409);
  assert.match(duplicate.body.message, /already exists/i);
});

test('POST /api/auth/login sends a code and only verifies credentials before issuing a session', async () => {
  await request(server).post('/api/auth/register').send({
    name: 'Dev User',
    email: 'dev@example.com',
    password: 'secret123',
  });
  const registrationChallenge = [...challengesStore.values()][0];
  await request(server).post('/api/auth/register/verify').send({
    challengeId: registrationChallenge.challengeId,
    code: deliveredCode,
  });

  const badLogin = await request(server).post('/api/auth/login').send({
    email: 'dev@example.com',
    password: 'wrong-password',
  });
  assert.equal(badLogin.status, 401);

  const goodLogin = await request(server).post('/api/auth/login').send({
    email: 'dev@example.com',
    password: 'secret123',
  });
  assert.equal(goodLogin.status, 200);
  assert.ok(goodLogin.body.challengeId);
  assert.equal(goodLogin.body.token, undefined);
  assert.equal(goodLogin.body.user, undefined);
  assert.equal(deliveredCode?.length, 6);

  const verification = await request(server)
    .post('/api/auth/login/verify')
    .send({
      challengeId: goodLogin.body.challengeId,
      code: deliveredCode,
    });
  assert.equal(verification.status, 200);
  assert.equal(verification.body.user.email, 'dev@example.com');
  assert.equal(verification.body.token, undefined);
  assert.ok(
    verification.headers['set-cookie']?.some((cookie) =>
      cookie.startsWith('devdesk_token='),
    ),
  );
});

test('login OTP rejects incorrect, expired, and replayed codes', async () => {
  const registration = await request(server).post('/api/auth/register').send({
    name: 'OTP User',
    email: 'otp@example.com',
    password: 'secret123',
  });
  await request(server).post('/api/auth/register/verify').send({
    challengeId: registration.body.challengeId,
    code: deliveredCode,
  });
  const login = await request(server).post('/api/auth/login').send({
    email: 'otp@example.com',
    password: 'secret123',
  });

  const invalid = await request(server)
    .post('/api/auth/login/verify')
    .send({
      challengeId: login.body.challengeId,
      code: deliveredCode === '000000' ? '000001' : '000000',
    });
  assert.equal(invalid.status, 400);

  const challenge = challengesStore.get(login.body.challengeId);
  challenge.expiresAt = new Date(Date.now() - 1);
  const expired = await request(server)
    .post('/api/auth/login/verify')
    .send({ challengeId: login.body.challengeId, code: deliveredCode });
  assert.equal(expired.status, 400);

  const newLogin = await request(server).post('/api/auth/login').send({
    email: 'otp@example.com',
    password: 'secret123',
  });
  const body = {
    challengeId: newLogin.body.challengeId,
    code: deliveredCode,
  };
  const accepted = await request(server).post('/api/auth/login/verify').send(body);
  assert.equal(accepted.status, 200);
  const replayed = await request(server).post('/api/auth/login/verify').send(body);
  assert.equal(replayed.status, 400);
});

test('login does not issue a session when SMTP delivery fails', async () => {
  const registration = await request(server).post('/api/auth/register').send({
    name: 'Mail Failure',
    email: 'mail-failure@example.com',
    password: 'secret123',
  });
  await request(server).post('/api/auth/register/verify').send({
    challengeId: registration.body.challengeId,
    code: deliveredCode,
  });
  mailService.sendOtpEmail = async () => {
    throw new Error('SMTP unavailable');
  };

  try {
    const response = await request(server).post('/api/auth/login').send({
      email: 'mail-failure@example.com',
      password: 'secret123',
    });

    assert.equal(response.status, 503);
    assert.equal(response.headers['set-cookie'], undefined);
    assert.equal(challengesStore.size, 0);
  } finally {
    mailService.sendOtpEmail = async (_email, code) => {
      deliveredCode = code;
    };
  }
});

test('GET /api/auth/me returns current user for valid Bearer token and cookie, and 401 otherwise', async () => {
  const unauth = await request(server).get('/api/auth/me');
  assert.equal(unauth.status, 401);

  const registerRes = await request(server).post('/api/auth/register').send({
    name: 'Me User',
    email: 'me@example.com',
    password: 'password123',
  });
  const verifiedRegistration = await request(server)
    .post('/api/auth/register/verify')
    .send({
      challengeId: registerRes.body.challengeId,
      code: deliveredCode,
    });

  const cookies = verifiedRegistration.headers['set-cookie'];

  const meWithBearer = await request(server)
    .get('/api/auth/me')
    .set(
      'Authorization',
      `Bearer ${cookies[0].match(/devdesk_token=([^;]+)/)[1]}`,
    );
  assert.equal(meWithBearer.status, 200);
  assert.equal(meWithBearer.body.user.email, 'me@example.com');

  const meWithCookie = await request(server)
    .get('/api/auth/me')
    .set('Cookie', cookies);
  assert.equal(meWithCookie.status, 200);
  assert.equal(meWithCookie.body.user.email, 'me@example.com');
});

test('GET /api/auth/me prefers a valid Bearer token over a stale cookie', async () => {
  const registerRes = await request(server).post('/api/auth/register').send({
    name: 'Bearer User',
    email: 'bearer@example.com',
    password: 'password123',
  });
  const verifiedRegistration = await request(server)
    .post('/api/auth/register/verify')
    .send({
      challengeId: registerRes.body.challengeId,
      code: deliveredCode,
    });

  const response = await request(server)
    .get('/api/auth/me')
    .set(
      'Authorization',
      `Bearer ${verifiedRegistration.headers['set-cookie'][0].match(/devdesk_token=([^;]+)/)[1]}`,
    )
    .set('Cookie', 'devdesk_token=stale-token');

  assert.equal(response.status, 200);
  assert.equal(response.body.user.email, 'bearer@example.com');
});

test('POST /api/auth/logout clears the auth cookie', async () => {
  const response = await request(server).post('/api/auth/logout');
  assert.equal(response.status, 200);
  assert.ok(
    response.headers['set-cookie']?.some((c) => c.includes('devdesk_token=;')),
  );
});
