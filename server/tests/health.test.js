import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';

let server;

before(() => {
  server = app.listen(0);
});

after((done) => {
  server.close(done);
});

test('GET /api/health reports the API status', async () => {
  const response = await request(server).get('/api/health');

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: 'ok' });
});
