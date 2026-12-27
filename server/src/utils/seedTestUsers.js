import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { User } from '../models/User.model.js';

const TEST_USERS = [
  {
    name: 'Maya Rodriguez',
    email: 'maya.lead@devdesk.test',
    password: 'DevDesk@123',
    role: 'manager',
    emailVerified: true,
    authProvider: 'local',
  },
  {
    name: 'Alex Kim',
    email: 'alex.dev@devdesk.test',
    password: 'DevDesk@123',
    role: 'developer',
    emailVerified: true,
    authProvider: 'local',
  },
  {
    name: 'Jordan Lee',
    email: 'jordan.qa@devdesk.test',
    password: 'DevDesk@123',
    role: 'member',
    emailVerified: true,
    authProvider: 'local',
  },
  {
    name: 'Priya Sharma',
    email: 'priya.pm@devdesk.test',
    password: 'DevDesk@123',
    role: 'manager',
    emailVerified: true,
    authProvider: 'local',
  },
  {
    name: 'Samir Patel',
    email: 'samir.dev@devdesk.test',
    password: 'DevDesk@123',
    role: 'developer',
    emailVerified: true,
    authProvider: 'local',
  },
];

async function seedTestUsers() {
  await connectDatabase(process.env.MONGODB_URI);

  let createdCount = 0;
  let existingCount = 0;

  for (const userData of TEST_USERS) {
    const existing = await User.findOne({ email: userData.email });
    if (existing) {
      existingCount += 1;
      continue;
    }

    await User.create(userData);
    createdCount += 1;
  }

  console.log(
    `Verified test users ready: ${createdCount} created, ${existingCount} already existed.`
  );
  await mongoose.disconnect();
}

seedTestUsers().catch(async (error) => {
  console.error('Failed to seed test users:', error.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
