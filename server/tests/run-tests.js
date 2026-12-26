import { spawn } from 'node:child_process';
import { MongoMemoryServer } from 'mongodb-memory-server';

const testDatabase = await MongoMemoryServer.create({
  instance: {
    dbName: 'devdesk_test',
  },
});
const testUri = testDatabase.getUri('devdesk_test');

try {
  const child = spawn(process.execPath, ['--test', 'tests/*.test.js'], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: 'test',
      TEST_MONGODB_URI: testUri,
      MONGODB_URI: testUri,
      JWT_SECRET: 'devdesk-integration-test-secret',
    },
    stdio: 'inherit',
  });

  const exitCode = await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', (code, signal) => {
      if (signal) {
        reject(new Error(`Test runner exited with signal ${signal}`));
      } else {
        resolve(code ?? 1);
      }
    });
  });

  process.exitCode = exitCode;
} finally {
  await testDatabase.stop();
}
