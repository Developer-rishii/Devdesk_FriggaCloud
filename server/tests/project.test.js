import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import jwt from 'jsonwebtoken';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-project-jwt-secret';

const { default: app } = await import('../src/app.js');
const { Project } = await import('../src/models/Project.model.js');
const { Task } = await import('../src/models/Task.model.js');
const { User } = await import('../src/models/User.model.js');

const owner = {
  _id: '507f1f77bcf86cd799439011',
  name: 'Project Owner',
  email: 'owner@example.com',
  role: 'developer',
  emailVerified: true,
  toSafeObject() {
    return { id: this._id, name: this.name, email: this.email };
  },
};
const member = {
  _id: '507f1f77bcf86cd799439012',
  name: 'Project Member',
  email: 'member@example.com',
  role: 'developer',
  emailVerified: true,
  toSafeObject() {
    return { id: this._id, name: this.name, email: this.email };
  },
};
const otherUser = {
  _id: '507f1f77bcf86cd799439013',
  name: 'Other User',
  email: 'other@example.com',
  role: 'developer',
  emailVerified: true,
  toSafeObject() {
    return { id: this._id, name: this.name, email: this.email };
  },
};

const users = new Map(
  [owner, member, otherUser].map((user) => [user._id, user]),
);
const projects = new Map();
const originalProjectCreate = Project.create;
const originalProjectCountDocuments = Project.countDocuments;
const originalProjectFind = Project.find;
const originalProjectFindById = Project.findById;
const originalTaskExists = Task.exists;
const originalUserFindById = User.findById;
const originalUserFindOne = User.findOne;
let nextProjectId = 1;

function createProjectRecord(input) {
  const id = `607f1f77bcf86cd7994390${String(nextProjectId++).padStart(2, '0')}`;
  const record = {
    _id: id,
    name: input.name,
    description: input.description || '',
    owner: users.get(input.owner.toString()) || input.owner,
    members: [],
    startDate: input.startDate || null,
    deadline: input.deadline || null,
    status: input.status || 'planning',
    progress: input.progress ?? 0,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    async save() {
      projects.set(this._id, this);
      return this;
    },
    async deleteOne() {
      projects.delete(this._id);
    },
    async populate(path) {
      if (path === 'members') {
        this.members = this.members.map(
          (userId) => users.get(userId.toString()) || userId,
        );
      }
      return this;
    },
  };
  projects.set(id, record);
  return record;
}

function tokenFor(user) {
  return jwt.sign({ sub: user._id }, process.env.JWT_SECRET);
}

function auth(user = owner) {
  return { Authorization: `Bearer ${tokenFor(user)}` };
}

before(() => {
  User.findById = async (id) => users.get(id) || null;
  User.findOne = async ({ email }) =>
    [...users.values()].find((user) => user.email === email) || null;
  Project.create = async (input) => createProjectRecord(input);
  Project.countDocuments = async (query = {}) =>
    [...projects.values()].filter((project) => {
      if (!query.owner) return true;
      const projectOwnerId = project.owner?._id || project.owner;
      return projectOwnerId?.toString() === query.owner.toString();
    }).length;
  Project.find = () => ({
    populate() {
      return this;
    },
    sort() {
      return [...projects.values()];
    },
  });
  Project.findById = (id) => ({
    populate() {
      return this;
    },
    then(resolve, reject) {
      return Promise.resolve(projects.get(id) || null).then(resolve, reject);
    },
  });
  Task.exists = async () => null;
});

beforeEach(() => {
  projects.clear();
  nextProjectId = 1;
});

after(() => {
  Project.create = originalProjectCreate;
  Project.countDocuments = originalProjectCountDocuments;
  Project.find = originalProjectFind;
  Project.findById = originalProjectFindById;
  Task.exists = originalTaskExists;
  User.findById = originalUserFindById;
  User.findOne = originalUserFindOne;
});

test('creates a project with owner and default status/progress', async () => {
  const response = await request(app)
    .post('/api/projects')
    .set(auth())
    .send({ name: 'DevDesk', description: 'Project management app' });

  assert.equal(response.status, 201);
  assert.equal(response.body.project.owner.id, owner._id);
  assert.equal(response.body.project.status, 'planning');
  assert.equal(response.body.project.progress, 0);
});

test('rejects invalid project fields and deadline before start date', async () => {
  const response = await request(app).post('/api/projects').set(auth()).send({
    name: 'X',
    startDate: '2026-05-02T00:00:00.000Z',
    deadline: '2026-05-01T00:00:00.000Z',
    progress: 101,
  });

  assert.equal(response.status, 400);
  assert.ok(Array.isArray(response.body.errors));
});

test('lists only visible projects and lets members view project details', async () => {
  const project = createProjectRecord({
    name: 'Shared Project',
    owner: owner._id,
  });
  project.members.push(member);

  const listed = await request(app).get('/api/projects').set(auth(member));
  const detail = await request(app)
    .get(`/api/projects/${project._id}`)
    .set(auth(member));
  const hidden = await request(app)
    .get(`/api/projects/${project._id}`)
    .set(auth(otherUser));

  assert.equal(listed.status, 200);
  assert.equal(listed.body.projects.length, 1);
  assert.equal(detail.status, 200);
  assert.equal(hidden.status, 404);
});

test('only owners can update or delete projects', async () => {
  const project = createProjectRecord({
    name: 'Owned Project',
    owner: owner._id,
  });
  project.members.push(member);

  const forbiddenUpdate = await request(app)
    .put(`/api/projects/${project._id}`)
    .set(auth(member))
    .send({ progress: 50 });
  const updated = await request(app)
    .put(`/api/projects/${project._id}`)
    .set(auth())
    .send({ progress: 50, status: 'active' });
  const forbiddenDelete = await request(app)
    .delete(`/api/projects/${project._id}`)
    .set(auth(member));
  const deleted = await request(app)
    .delete(`/api/projects/${project._id}`)
    .set(auth());

  assert.equal(forbiddenUpdate.status, 403);
  assert.equal(updated.status, 200);
  assert.equal(updated.body.project.progress, 50);
  assert.equal(forbiddenDelete.status, 403);
  assert.equal(deleted.status, 204);
  assert.equal(projects.has(project._id), false);
});

test('rejects an update that makes the deadline earlier than the saved start date', async () => {
  const project = createProjectRecord({
    name: 'Dated Project',
    owner: owner._id,
    startDate: new Date('2026-05-02T00:00:00.000Z'),
    deadline: new Date('2026-05-10T00:00:00.000Z'),
  });

  const response = await request(app)
    .put(`/api/projects/${project._id}`)
    .set(auth())
    .send({ deadline: '2026-05-01T00:00:00.000Z' });

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    'Deadline cannot be before the start date.',
  );
});

test('owners can add an existing user as a project member', async () => {
  const project = createProjectRecord({
    name: 'Team Project',
    owner: owner._id,
  });
  const response = await request(app)
    .post(`/api/projects/${project._id}/members`)
    .set(auth())
    .send({ email: member.email });

  assert.equal(response.status, 200);
  assert.equal(response.body.project.members[0].id, member._id);
});

test('only owners can manage project members and owners can remove members', async () => {
  const project = createProjectRecord({
    name: 'Team Project',
    owner: owner._id,
  });
  project.members.push(member);

  const forbidden = await request(app)
    .delete(`/api/projects/${project._id}/members/${member._id}`)
    .set(auth(member));
  const removed = await request(app)
    .delete(`/api/projects/${project._id}/members/${member._id}`)
    .set(auth());

  assert.equal(forbidden.status, 403);
  assert.equal(removed.status, 200);
  assert.equal(removed.body.project.members.length, 0);
});

test('project endpoints require authentication and reject invalid IDs', async () => {
  const unauthenticated = await request(app).get('/api/projects');
  const invalidId = await request(app)
    .get('/api/projects/not-an-object-id')
    .set(auth());

  assert.equal(unauthenticated.status, 401);
  assert.equal(invalidId.status, 400);
});
