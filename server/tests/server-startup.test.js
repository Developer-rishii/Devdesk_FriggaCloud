import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startServer } from '../src/server.js';

test('does not start listening when the database connection fails', async () => {
  let listenerStarted = false;

  await assert.rejects(
    startServer({
      databaseUri: 'mongodb://invalid-test-host/devdesk_test',
      connect: async () => {
        throw new Error('connection failed');
      },
      listen: () => {
        listenerStarted = true;
      },
    }),
    /connection failed/,
  );

  assert.equal(listenerStarted, false);
});
