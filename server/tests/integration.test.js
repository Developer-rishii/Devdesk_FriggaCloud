import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import { Project } from '../src/models/Project.model.js';
import { Task } from '../src/models/Task.model.js';
import { TaskComment } from '../src/models/TaskComment.model.js';
import { User } from '../src/models/User.model.js';
import { signToken } from '../src/utils/jwt.js';

let server;
let owner;
let member;
let outsider;
let project;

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
  ]);
  server = app.listen(0);
});

beforeEach(async () => {
  await Promise.all([
    Task.deleteMany({}),
    TaskComment.deleteMany({}),
    Project.deleteMany({}),
    User.deleteMany({}),
  ]);
  owner = await User.create({
    name: 'Integration Owner',
    email: 'owner@example.com',
    password: 'safe-password-1',
  });
  member = await User.create({
    name: 'Integration Member',
    email: 'member@example.com',
    password: 'safe-password-2',
  });
  outsider = await User.create({
    name: 'Integration Outsider',
    email: 'outsider@example.com',
    password: 'safe-password-3',
  });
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
    Project.deleteMany({}),
    User.deleteMany({}),
  ]);
  await mongoose.disconnect();
});

test('register, login, invalid credentials, and protected current-user API use MongoDB', async () => {
  const registration = await request(server).post('/api/auth/register').send({
    name: 'New User',
    email: 'new@example.com',
    password: 'strong-pass-123',
  });
  assert.equal(registration.status, 201);
  const storedUser = await User.findOne({ email: 'new@example.com' }).select(
    '+password',
  );
  assert.ok(storedUser.password);
  assert.notEqual(storedUser.password, 'strong-pass-123');

  const login = await request(server).post('/api/auth/login').send({
    email: 'new@example.com',
    password: 'strong-pass-123',
  });
  assert.equal(login.status, 200);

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
