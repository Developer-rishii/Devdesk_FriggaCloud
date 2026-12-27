import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key';
process.env.JWT_EXPIRES_IN = '1h';

const { default: app } = await import('../src/app.js');
const { signToken } = await import('../src/utils/jwt.js');
const { User } = await import('../src/models/User.model.js');
const { Project } = await import('../src/models/Project.model.js');
const { Task } = await import('../src/models/Task.model.js');

let server;
let mockProjects = [];
let mockTasks = [];

const testUser = {
  _id: '507f1f77bcf86cd799439011',
  name: 'Rushikesh Sawarkar',
  email: 'rushi@example.com',
  role: 'developer',
  emailVerified: true,
  plan: 'pro',
  billingCycle: 'monthly',
  planExpiresAt: new Date(Date.now() + 86400000),
  toSafeObject() {
    return {
      id: this._id,
      name: this.name,
      email: this.email,
      role: this.role,
    };
  },
};

const starterUser = {
  _id: '507f1f77bcf86cd799439099',
  name: 'Starter User',
  email: 'starter@example.com',
  role: 'developer',
  emailVerified: true,
  toSafeObject() {
    return {
      id: this._id,
      name: this.name,
      email: this.email,
      role: this.role,
    };
  },
};

const originalUserFindById = User.findById;
const originalProjectFind = Project.find;
const originalTaskFind = Task.find;

function makeChain(items) {
  const chain = {
    populate() {
      return chain;
    },
    sort() {
      return Promise.resolve(items);
    },
  };
  return chain;
}

before(() => {
  User.findById = async (id) => {
    if (id === testUser._id) return testUser;
    if (id === starterUser._id) return starterUser;
    return null;
  };
  Project.find = () => makeChain(mockProjects);
  Task.find = () => makeChain(mockTasks);
  server = app.listen(0);
});

beforeEach(() => {
  mockProjects = [];
  mockTasks = [];
});

after((done) => {
  User.findById = originalUserFindById;
  Project.find = originalProjectFind;
  Task.find = originalTaskFind;
  server.close(done);
});

test('GET /api/dashboard requires authentication', async () => {
  const response = await request(server).get('/api/dashboard');
  assert.equal(response.status, 401);
});

test('GET /api/dashboard returns zeroed stats when user has no projects', async () => {
  const token = signToken({ sub: testUser._id, role: testUser.role });
  const response = await request(server)
    .get('/api/dashboard')
    .set('Authorization', `Bearer ${token}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.stats.totalProjects, 0);
  assert.equal(response.body.stats.totalTasks, 0);
  assert.equal(response.body.stats.highPriorityIssues, 0);
  assert.deepEqual(response.body.projectProgress, []);
  assert.deepEqual(response.body.highPriorityTasks, []);
  assert.equal(response.body.weeklyActivity.length, 7);
});

test('GET /api/dashboard aggregates project and task metrics from MongoDB models', async () => {
  const now = new Date();
  mockProjects = [
    {
      _id: 'proj-1',
      name: 'Core Auth',
      status: 'active',
      progress: 75,
      owner: { name: 'Rushikesh Sawarkar' },
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: 'proj-2',
      name: 'Billing API',
      status: 'planning',
      progress: 20,
      owner: { name: 'Rushikesh Sawarkar' },
      createdAt: now,
      updatedAt: now,
    },
  ];

  mockTasks = [
    {
      _id: 'task-1',
      title: 'Fix OAuth callback timeout',
      type: 'Bug',
      project: { _id: 'proj-1', name: 'Core Auth' },
      assignedTo: { name: 'Rushikesh Sawarkar' },
      createdBy: { name: 'Rushikesh Sawarkar' },
      priority: 'Critical',
      status: 'In Progress',
      dueDate: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: 'task-2',
      title: 'Add rate limiter middleware',
      type: 'Task',
      project: { _id: 'proj-1', name: 'Core Auth' },
      assignedTo: null,
      createdBy: { name: 'Rushikesh Sawarkar' },
      priority: 'High',
      status: 'Todo',
      dueDate: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: 'task-3',
      title: 'Write auth unit tests',
      type: 'Task',
      project: { _id: 'proj-2', name: 'Billing API' },
      assignedTo: { name: 'Rushikesh Sawarkar' },
      createdBy: { name: 'Rushikesh Sawarkar' },
      priority: 'Low',
      status: 'Completed',
      dueDate: null,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const token = signToken({ sub: testUser._id, role: testUser.role });
  const response = await request(server)
    .get('/api/dashboard')
    .set('Authorization', `Bearer ${token}`);

  assert.equal(response.status, 200);
  assert.deepEqual(response.body.stats, {
    totalProjects: 2,
    activeProjects: 1,
    totalTasks: 3,
    pendingTasks: 1,
    inProgressTasks: 1,
    inReviewTasks: 0,
    completedTasks: 1,
    highPriorityIssues: 2,
    criticalIssues: 1,
  });
  assert.equal(response.body.projectProgress.length, 2);
  assert.equal(response.body.highPriorityTasks[0].priority, 'Critical');
  assert.equal(response.body.recentActivity.length, 5);
  assert.equal(response.body.insights.enabled, true);
  assert.equal(response.body.insights.plan, 'pro');
});

test('GET /api/dashboard gates weeklyActivity and overdueCount for starter users', async () => {
  const token = signToken({ sub: starterUser._id, role: starterUser.role });
  const response = await request(server)
    .get('/api/dashboard')
    .set('Authorization', `Bearer ${token}`);

  assert.equal(response.status, 200);
  assert.deepEqual(response.body.weeklyActivity, []);
  assert.equal(response.body.insights.enabled, false);
  assert.equal(response.body.insights.plan, 'starter');
  assert.equal(response.body.insights.overdueCount, null);
});
