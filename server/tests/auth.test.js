import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import bcrypt from 'bcrypt';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key';
process.env.JWT_EXPIRES_IN = '1h';

const { default: app } = await import('../src/app.js');
const { User } = await import('../src/models/User.model.js');

let server;
const usersStore = new Map();
let nextId = 1;

function createUserRecord({ name, email, password, role = 'developer' }) {
  const id = `507f1f77bcf86cd7994390${String(nextId++).padStart(2, '0')}`;
  const record = {
    _id: id,
    name,
    email,
    password,
    role,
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
        createdAt: this.createdAt,
      };
    },
  };
  return record;
}

const originalFindOne = User.findOne;
const originalCreate = User.create;
const originalFindById = User.findById;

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

  User.findById = async (id) => {
    for (const user of usersStore.values()) {
      if (user._id === id) {
        return user;
      }
    }
    return null;
  };

  server = app.listen(0);
});

beforeEach(() => {
  usersStore.clear();
});

after((done) => {
  User.findOne = originalFindOne;
  User.create = originalCreate;
  User.findById = originalFindById;
  server.close(done);
});

test('POST /api/auth/register creates a user, sets cookie, and returns safe profile', async () => {
  const response = await request(server).post('/api/auth/register').send({
    name: 'Rushikesh Sawarkar',
    email: 'rushi@example.com',
    password: 'password123',
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.user.name, 'Rushikesh Sawarkar');
  assert.equal(response.body.user.email, 'rushi@example.com');
  assert.equal(response.body.user.password, undefined);
  assert.ok(response.body.token);
  assert.ok(
    response.headers['set-cookie']?.some((c) => c.startsWith('devdesk_token=')),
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
  await request(server).post('/api/auth/register').send({
    name: 'First User',
    email: 'dup@example.com',
    password: 'password123',
  });

  const duplicate = await request(server).post('/api/auth/register').send({
    name: 'Second User',
    email: 'dup@example.com',
    password: 'password123',
  });

  assert.equal(duplicate.status, 409);
  assert.match(duplicate.body.message, /already exists/i);
});

test('POST /api/auth/login authenticates valid user and rejects wrong password', async () => {
  await request(server).post('/api/auth/register').send({
    name: 'Dev User',
    email: 'dev@example.com',
    password: 'secret123',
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
  assert.equal(goodLogin.body.user.email, 'dev@example.com');
  assert.ok(goodLogin.body.token);
});

test('GET /api/auth/me returns current user for valid Bearer token and cookie, and 401 otherwise', async () => {
  const unauth = await request(server).get('/api/auth/me');
  assert.equal(unauth.status, 401);

  const registerRes = await request(server).post('/api/auth/register').send({
    name: 'Me User',
    email: 'me@example.com',
    password: 'password123',
  });

  const { token } = registerRes.body;
  const cookies = registerRes.headers['set-cookie'];

  const meWithBearer = await request(server)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${token}`);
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

  const response = await request(server)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${registerRes.body.token}`)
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
