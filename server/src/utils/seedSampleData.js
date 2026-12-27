import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { Project } from '../models/Project.model.js';
import { Task } from '../models/Task.model.js';
import { TaskComment } from '../models/TaskComment.model.js';
import { User } from '../models/User.model.js';

function daysFromNow(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date;
}

async function seedSampleData() {
  await connectDatabase(process.env.MONGODB_URI);

  const owner = await User.findOne({ name: /Rushikesh Sawarkar/i });
  if (!owner) {
    throw new Error('Could not find user matching "Rushikesh Sawarkar".');
  }

  const testEmails = [
    'maya.lead@devdesk.test',
    'alex.dev@devdesk.test',
    'jordan.qa@devdesk.test',
    'priya.pm@devdesk.test',
    'samir.dev@devdesk.test',
  ];
  const testUsers = await User.find({ email: { $in: testEmails } });
  const byEmail = new Map(testUsers.map((u) => [u.email, u]));
  const pick = (email) => byEmail.get(email)?._id || owner._id;

  const projectDefs = [
    {
      name: 'Core Auth Service',
      description:
        'Unified JWT, email OTP verification, Google OAuth 2.0, and session security microservice.',
      status: 'active',
      progress: 75,
      startDate: daysFromNow(-21),
      deadline: daysFromNow(14),
      members: [
        pick('maya.lead@devdesk.test'),
        pick('alex.dev@devdesk.test'),
        pick('samir.dev@devdesk.test'),
      ],
    },
    {
      name: 'Billing & Invoices API',
      description:
        'Metered usage tracking, invoice PDF generation, GST calculation, and webhook retries.',
      status: 'active',
      progress: 50,
      startDate: daysFromNow(-14),
      deadline: daysFromNow(21),
      members: [
        pick('priya.pm@devdesk.test'),
        pick('alex.dev@devdesk.test'),
        pick('jordan.qa@devdesk.test'),
      ],
    },
    {
      name: 'Webhooks v2',
      description:
        'Signed webhook delivery queue with exponential backoff and dead-letter replay UI.',
      status: 'on_hold',
      progress: 65,
      startDate: daysFromNow(-28),
      deadline: daysFromNow(10),
      members: [
        pick('samir.dev@devdesk.test'),
        pick('jordan.qa@devdesk.test'),
      ],
    },
    {
      name: 'Telemetry Dashboard',
      description:
        'Real-time latency charts, API error tracking, and sprint velocity analytics for teams.',
      status: 'planning',
      progress: 25,
      startDate: daysFromNow(-5),
      deadline: daysFromNow(30),
      members: [
        pick('maya.lead@devdesk.test'),
        pick('jordan.qa@devdesk.test'),
        pick('priya.pm@devdesk.test'),
      ],
    },
  ];

  const projectsByName = new Map();
  let projectsCreated = 0;

  for (const def of projectDefs) {
    let project = await Project.findOne({ owner: owner._id, name: def.name });
    if (!project) {
      project = await Project.create({ ...def, owner: owner._id });
      projectsCreated += 1;
    }
    projectsByName.set(def.name, project);
  }

  const taskDefs = [
    {
      project: 'Core Auth Service',
      title: 'Fix OAuth2 PKCE callback timeout on Safari',
      description:
        'Investigate state cookie SameSite behavior when redirecting back from Google consent on iOS Safari.',
      type: 'Bug',
      priority: 'Critical',
      status: 'In Progress',
      assignedTo: owner._id,
      dueDate: daysFromNow(2),
    },
    {
      project: 'Core Auth Service',
      title: 'Add rate limiting to forgot-password endpoint',
      description: 'Prevent email bombing by limiting password reset requests per IP and email.',
      type: 'Task',
      priority: 'High',
      status: 'In Review',
      assignedTo: pick('maya.lead@devdesk.test'),
      dueDate: daysFromNow(3),
    },
    {
      project: 'Core Auth Service',
      title: 'Write integration tests for explicit Google link flow',
      description: 'Verify unlinked local emails require password confirmation before linking.',
      type: 'Task',
      priority: 'Medium',
      status: 'Completed',
      assignedTo: pick('alex.dev@devdesk.test'),
      dueDate: daysFromNow(-1),
    },
    {
      project: 'Core Auth Service',
      title: 'Enforce SAML group mapping for org admins',
      description: 'Map identity provider roles to DevDesk manager/developer permissions.',
      type: 'Task',
      priority: 'Medium',
      status: 'Todo',
      assignedTo: pick('samir.dev@devdesk.test'),
      dueDate: daysFromNow(9),
    },
    {
      project: 'Billing & Invoices API',
      title: 'Add CSV export for monthly usage invoices',
      description: 'Allow workspace managers to download invoice summaries in CSV format.',
      type: 'Task',
      priority: 'Medium',
      status: 'Todo',
      assignedTo: pick('alex.dev@devdesk.test'),
      dueDate: daysFromNow(7),
    },
    {
      project: 'Billing & Invoices API',
      title: 'Fix rounding mismatch on INR GST line items',
      description: 'Ensure 18% GST totals match paise precision across multi-seat subscriptions.',
      type: 'Bug',
      priority: 'High',
      status: 'In Progress',
      assignedTo: pick('priya.pm@devdesk.test'),
      dueDate: daysFromNow(4),
    },
    {
      project: 'Billing & Invoices API',
      title: 'Add Redis rate-limit fallback on cluster restart',
      description: 'Gracefully degrade to in-memory limiter if Redis is temporarily unavailable.',
      type: 'Task',
      priority: 'High',
      status: 'In Review',
      assignedTo: owner._id,
      dueDate: daysFromNow(5),
    },
    {
      project: 'Billing & Invoices API',
      title: 'Update OpenAPI schema examples for billing webhooks',
      description: 'Include sample payloads for invoice.paid and invoice.failed events.',
      type: 'Task',
      priority: 'Low',
      status: 'Completed',
      assignedTo: pick('jordan.qa@devdesk.test'),
      dueDate: daysFromNow(-2),
    },
    {
      project: 'Webhooks v2',
      title: 'Prevent duplicate webhook retries on 502 errors',
      description: 'Include idempotency keys in webhook headers and deduplicate queued jobs.',
      type: 'Bug',
      priority: 'Critical',
      status: 'In Review',
      assignedTo: pick('samir.dev@devdesk.test'),
      dueDate: daysFromNow(2),
    },
    {
      project: 'Webhooks v2',
      title: 'Rotate signing keys for webhook payloads',
      description: 'Support dual active HMAC secrets during key rotation windows.',
      type: 'Task',
      priority: 'High',
      status: 'Completed',
      assignedTo: pick('samir.dev@devdesk.test'),
      dueDate: daysFromNow(-3),
    },
    {
      project: 'Webhooks v2',
      title: 'Support batch webhook replay from dead-letter queue',
      description: 'Let developers re-dispatch selected failed deliveries from the dashboard.',
      type: 'Task',
      priority: 'Medium',
      status: 'Todo',
      assignedTo: pick('jordan.qa@devdesk.test'),
      dueDate: daysFromNow(12),
    },
    {
      project: 'Telemetry Dashboard',
      title: 'Optimize MongoDB index on audit_events.createdAt',
      description: 'Add compound index for projectId + createdAt to speed up 7-day charts.',
      type: 'Task',
      priority: 'High',
      status: 'Todo',
      assignedTo: pick('maya.lead@devdesk.test'),
      dueDate: daysFromNow(6),
    },
    {
      project: 'Telemetry Dashboard',
      title: 'Stream OpenTelemetry spans to collector endpoint',
      description: 'Verify trace context propagates through Express route handlers.',
      type: 'Bug',
      priority: 'Medium',
      status: 'In Progress',
      assignedTo: pick('jordan.qa@devdesk.test'),
      dueDate: daysFromNow(8),
    },
    {
      project: 'Telemetry Dashboard',
      title: 'Document telemetry env vars in README',
      description: 'Add setup notes for local dashboard metrics and CI checks.',
      type: 'Task',
      priority: 'Low',
      status: 'Completed',
      assignedTo: pick('priya.pm@devdesk.test'),
      dueDate: daysFromNow(-1),
    },
  ];

  let tasksCreated = 0;
  let commentsCreated = 0;

  for (const def of taskDefs) {
    const project = projectsByName.get(def.project);
    let task = await Task.findOne({ project: project._id, title: def.title });
    if (!task) {
      task = await Task.create({
        title: def.title,
        description: def.description,
        type: def.type,
        project: project._id,
        assignedTo: def.assignedTo,
        createdBy: owner._id,
        priority: def.priority,
        status: def.status,
        dueDate: def.dueDate,
      });
      tasksCreated += 1;

      if (def.priority === 'Critical') {
        const commentExists = await TaskComment.findOne({ task: task._id });
        if (!commentExists) {
          await TaskComment.create({
            task: task._id,
            author: pick('maya.lead@devdesk.test'),
            body: 'Reproduced locally — prioritizing this for the current sprint.',
          });
          commentsCreated += 1;
        }
      }
    }
  }

  console.log(
    `Sample data ready for ${owner.name}: ${projectsCreated} projects, ${tasksCreated} tasks, ${commentsCreated} comments created.`
  );
  await mongoose.disconnect();
}

seedSampleData().catch(async (error) => {
  console.error('Failed to seed sample data:', error.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
