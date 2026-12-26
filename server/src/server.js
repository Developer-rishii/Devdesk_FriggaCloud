import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import app from './app.js';
import { connectDatabase } from './config/database.js';

export async function startServer({
  databaseUri = process.env.MONGODB_URI,
  port = Number(process.env.PORT) || 5000,
  connect = connectDatabase,
  listen = (...args) => app.listen(...args),
} = {}) {
  await connect(databaseUri);
  return listen(port, () => {
    console.log(`DevDesk API listening on port ${port}`);
  });
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  try {
    await startServer();
  } catch (error) {
    console.error('Failed to start DevDesk API:', error);
    process.exitCode = 1;
  }
}
