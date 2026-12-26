import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import jwt from 'jsonwebtoken';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-task-jwt-secret';

const { default: app } = await import('../src/app.js');
const { Project } = await import('../src/models/Project.model.js');
const { Task } = await import('../src/models/Task.model.js');
const { TaskComment } = await import('../src/models/TaskComment.model.js');
const { User } = await import('../src/models/User.model.js');

const owner = {
  _id: '507f1f77bcf86cd799439021',
  name: 'Task Owner',
  email: 'owner@example.com',
  emailVerified: true,
};
const member = {
  _id: '507f1f77bcf86cd799439022',
  name: 'Task Member',
  email: 'member@example.com',
  emailVerified: true,
};
const outsider = {
  _id: '507f1f77bcf86cd799439023',
  name: 'Outsider',
  email: 'outsider@example.com',
  emailVerified: true,
};

const users = new Map(
  [owner, member, outsider].map((user) => [user._id, user]),
);

const project = {
  _id: '607f1f77bcf86cd799439021',
  name: 'Test Project',
  owner,
  members: [member],
};

const inaccessibleProject = {
  _id: '607f1f77bcf86cd799439022',
  name: 'Private Project',
  owner: outsider,
  members: [],
};

const originalUserFindById = User.findById;
const originalProjectFindById = Project.findById;
const originalProjectFind = Project.find;
const originalTaskCreate = Task.create;
const originalTaskFind = Task.find;
const originalTaskFindById = Task.findById;
const originalCommentDeleteMany = TaskComment.deleteMany;

let tasks = new Map();
let nextTaskId = 1;

function auth(user) {
  const token = jwt.sign({ sub: user._id }, process.env.JWT_SECRET);
  return { Authorization: `Bearer ${token}` };
}

function makeProjectQuery(item) {
  const chain = {
    populate() {
      return chain;
    },
    select() {
      return Promise.resolve(item ? [item] : []);
    },
    then(resolve, reject) {
      return Promise.resolve(item || null).then(resolve, reject);
    },
  };
  return chain;
}

function makeTaskRecord(input) {
  const id = `707f1f77bcf86cd7994390${String(nextTaskId++).padStart(2, '0')}`;
  const record = {
    _id: id,
    title: input.title,
    description: input.description || '',
    type: input.type || 'Task',
    project,
    assignedTo: input.assignedTo
      ? users.get(input.assignedTo.toString()) || null
      : null,
    createdBy: users.get(input.createdBy.toString()),
    priority: input.priority || 'Medium',
    status: input.status || 'Todo',
    dueDate: input.dueDate || null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    async save() {
      tasks.set(this._id, this);
      return this;
    },
    async deleteOne() {
      tasks.delete(this._id);
    },
    async populate(path) {
      if (path === 'project') this.project = project;
      if (path === 'assignedTo' && this.assignedTo) {
        this.assignedTo = users.get(
          this.assignedTo._id?.toString() || this.assignedTo.toString(),
        );
      }
      if (path === 'createdBy')
        this.createdBy = users.get(
          this.createdBy._id?.toString() || this.createdBy.toString(),
        );
      return this;
    },
  };
  tasks.set(id, record);
  return record;
}

function makeTaskQuery(items) {
  const chain = {
    populate() {
      return chain;
    },
    sort() {
      return Promise.resolve(items);
    },
    then(resolve, reject) {
      return Promise.resolve(items).then(resolve, reject);
    },
  };
  return chain;
}

before(() => {
  User.findById = async (id) => users.get(id.toString()) || null;
  Project.findById = (id) =>
    makeProjectQuery(
      id === project._id
        ? project
        : id === inaccessibleProject._id
          ? inaccessibleProject
          : null,
    );
  Project.find = ({ $or }) => {
    if ($or?.some((condition) => condition.members)) {
      return { select: () => Promise.resolve([project]) };
    }
    return { select: () => Promise.resolve([project]) };
  };
  Task.create = async (input) => makeTaskRecord(input);
  Task.find = (query) => {
    let items = [...tasks.values()];
    if (query.project?.$in) {
      const projectId = query.project.$in[0]?.toString();
      items = items.filter((task) => task.project._id === projectId);
    } else if (query.project) {
      items = items.filter((task) => task.project._id === query.project);
    }
    if (query.status)
      items = items.filter((task) => task.status === query.status);
    if (query.priority)
      items = items.filter((task) => task.priority === query.priority);
    if (query.assignedTo) {
      items = items.filter(
        (task) => idString(task.assignedTo) === query.assignedTo,
      );
    }
    if (query.title?.$regex) {
      const search = new RegExp(query.title.$regex, query.title.$options);
      items = items.filter((task) => search.test(task.title));
    }
    return makeTaskQuery(items);
  };
  Task.findById = (id) => makeProjectQuery(tasks.get(id));
  TaskComment.deleteMany = async () => ({ deletedCount: 0 });
});

beforeEach(() => {
  tasks = new Map();
  nextTaskId = 1;
});

after(() => {
  User.findById = originalUserFindById;
  Project.findById = originalProjectFindById;
  Project.find = originalProjectFind;
  Task.create = originalTaskCreate;
  Task.find = originalTaskFind;
  Task.findById = originalTaskFindById;
  TaskComment.deleteMany = originalCommentDeleteMany;
});

function idString(value) {
  return value?._id?.toString() || value?.toString();
}

test('creates a task with valid project and assignee', async () => {
  const response = await request(app).post('/api/tasks').set(auth(owner)).send({
    title: 'Fix login',
    description: 'Fix the login redirect',
    type: 'Bug',
    project: project._id,
    assignedTo: member._id,
    priority: 'High',
    status: 'Todo',
    dueDate: '2026-06-01T00:00:00.000Z',
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.task.title, 'Fix login');
  assert.equal(response.body.task.assignedTo.id, member._id);
  assert.equal(response.body.task.createdBy.id, owner._id);
});

test('rejects task creation for inaccessible projects and invalid assignees', async () => {
  const inaccessible = await request(app)
    .post('/api/tasks')
    .set(auth(owner))
    .send({
      title: 'Private task',
      project: inaccessibleProject._id,
    });

  const invalidAssignee = await request(app)
    .post('/api/tasks')
    .set(auth(owner))
    .send({
      title: 'Invalid assignee',
      project: project._id,
      assignedTo: outsider._id,
    });

  assert.equal(inaccessible.status, 403);
  assert.equal(invalidAssignee.status, 400);
});

test('lists visible tasks with search and filters', async () => {
  makeTaskRecord({
    title: 'Fix authentication callback',
    description: '',
    project: project._id,
    assignedTo: member._id,
    createdBy: owner._id,
    priority: 'Critical',
    status: 'In Progress',
  });
  makeTaskRecord({
    title: 'Update project copy',
    description: '',
    project: project._id,
    assignedTo: null,
    createdBy: owner._id,
    priority: 'Low',
    status: 'Todo',
  });

  const response = await request(app)
    .get('/api/tasks')
    .set(auth(owner))
    .query({ search: 'auth', status: 'In Progress', priority: 'Critical' });

  assert.equal(response.status, 200);
  assert.equal(response.body.tasks.length, 1);
  assert.equal(response.body.tasks[0].title, 'Fix authentication callback');
});

test('creator or owner can update/delete while outsider cannot', async () => {
  const task = makeTaskRecord({
    title: 'Original title',
    project: project._id,
    assignedTo: member._id,
    createdBy: member._id,
    priority: 'Medium',
    status: 'Todo',
  });

  const forbidden = await request(app)
    .put(`/api/tasks/${task._id}`)
    .set(auth(outsider))
    .send({ title: 'Forbidden' });
  const updated = await request(app)
    .put(`/api/tasks/${task._id}`)
    .set(auth(owner))
    .send({ title: 'Owner updated', priority: 'High' });
  const deleted = await request(app)
    .delete(`/api/tasks/${task._id}`)
    .set(auth(owner));

  assert.equal(forbidden.status, 403);
  assert.equal(updated.status, 200);
  assert.equal(updated.body.task.title, 'Owner updated');
  assert.equal(deleted.status, 204);
});

test('assignee can update status but unrelated member cannot', async () => {
  const task = makeTaskRecord({
    title: 'Assigned task',
    project: project._id,
    assignedTo: member._id,
    createdBy: owner._id,
    priority: 'Medium',
    status: 'Todo',
  });
  const secondMember = {
    _id: '507f1f77bcf86cd799439024',
    name: 'Second Member',
    email: 'second@example.com',
  };
  users.set(secondMember._id, secondMember);
  project.members.push(secondMember);

  const allowed = await request(app)
    .patch(`/api/tasks/${task._id}/status`)
    .set(auth(member))
    .send({ status: 'In Progress' });
  const forbidden = await request(app)
    .patch(`/api/tasks/${task._id}/status`)
    .set(auth(secondMember))
    .send({ status: 'Completed' });

  assert.equal(allowed.status, 200);
  assert.equal(allowed.body.task.status, 'In Progress');
  assert.equal(forbidden.status, 403);
});

test('rejects invalid task IDs and status values', async () => {
  const invalidId = await request(app)
    .get('/api/tasks/not-an-object-id')
    .set(auth(owner));
  const invalidStatus = await request(app)
    .patch('/api/tasks/707f1f77bcf86cd799439099/status')
    .set(auth(owner))
    .send({ status: 'Blocked' });

  assert.equal(invalidId.status, 400);
  assert.equal(invalidStatus.status, 400);
});
