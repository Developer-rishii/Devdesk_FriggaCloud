import { getEffectivePlan } from '../config/planCatalog.js';
import { Project } from '../models/Project.model.js';
import { Task } from '../models/Task.model.js';
import { User } from '../models/User.model.js';

const PRIORITY_RANK = { Critical: 0, High: 1, Medium: 2, Low: 3 };
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function buildWeeklyActivity(tasks) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const buckets = [];
  const indexByDate = new Map();

  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(today);
    day.setDate(today.getDate() - offset);
    const key = day.toISOString().slice(0, 10);
    const bucket = {
      date: key,
      label: DAY_NAMES[day.getDay()],
      created: 0,
      inProgress: 0,
      completed: 0,
    };
    indexByDate.set(key, bucket);
    buckets.push(bucket);
  }

  for (const task of tasks) {
    const createdKey = task.createdAt
      ? new Date(task.createdAt).toISOString().slice(0, 10)
      : null;
    if (createdKey && indexByDate.has(createdKey)) {
      indexByDate.get(createdKey).created += 1;
    }

    const updatedKey = task.updatedAt
      ? new Date(task.updatedAt).toISOString().slice(0, 10)
      : null;
    if (updatedKey && indexByDate.has(updatedKey)) {
      if (task.status === 'Completed') {
        indexByDate.get(updatedKey).completed += 1;
      } else if (task.status === 'In Progress' || task.status === 'In Review') {
        indexByDate.get(updatedKey).inProgress += 1;
      }
    }
  }

  return buckets;
}

function buildRecentActivity(tasks, projects) {
  const items = [];

  for (const task of tasks) {
    items.push({
      id: task._id.toString(),
      kind: 'task',
      title: task.title,
      projectName: task.project?.name || 'Project',
      actorName: task.assignedTo?.name || task.createdBy?.name || 'Team Member',
      status: task.status,
      priority: task.priority,
      timestamp: task.updatedAt || task.createdAt,
    });
  }

  for (const project of projects) {
    items.push({
      id: project._id.toString(),
      kind: 'project',
      title: project.name,
      projectName: project.status,
      actorName: project.owner?.name || 'Project Owner',
      status: project.status,
      priority: null,
      timestamp: project.updatedAt || project.createdAt,
    });
  }

  return items
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 6);
}

/**
 * Aggregate dashboard metrics, charts, priority tasks, and activity from MongoDB.
 */
export async function getDashboardOverview(userId) {
  const user = await User.findById(userId);
  const plan = getEffectivePlan(user);
  const insightsEnabled = Boolean(plan.entitlements.insightsEnabled);

  const projects = await Project.find({
    $or: [{ owner: userId }, { members: userId }],
  })
    .populate('owner', 'name email')
    .sort({ updatedAt: -1 });

  const projectIds = projects.map((project) => project._id);

  const tasks =
    projectIds.length > 0
      ? await Task.find({ project: { $in: projectIds } })
          .populate('project', 'name')
          .populate('assignedTo', 'name email')
          .populate('createdBy', 'name email')
          .sort({ updatedAt: -1 })
      : [];

  const statusDistribution = {
    Todo: 0,
    'In Progress': 0,
    'In Review': 0,
    Completed: 0,
  };

  let highPriorityCount = 0;
  let criticalCount = 0;

  for (const task of tasks) {
    if (Object.hasOwn(statusDistribution, task.status)) {
      statusDistribution[task.status] += 1;
    }
    if (task.priority === 'High' || task.priority === 'Critical') {
      highPriorityCount += 1;
    }
    if (task.priority === 'Critical') {
      criticalCount += 1;
    }
  }

  const activeProjects = projects.filter((p) => p.status === 'active').length;

  const projectProgress = projects.slice(0, 4).map((project) => ({
    id: project._id.toString(),
    name: project.name,
    status: project.status,
    progress: project.progress ?? 0,
  }));

  const highPriorityTasks = [...tasks]
    .sort((a, b) => {
      const rankDiff =
        (PRIORITY_RANK[a.priority] ?? 99) - (PRIORITY_RANK[b.priority] ?? 99);
      if (rankDiff !== 0) return rankDiff;
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    })
    .slice(0, 10)
    .map((task) => ({
      id: task._id.toString(),
      title: task.title,
      type: task.type,
      projectId: task.project?._id?.toString() || null,
      projectName: task.project?.name || 'Project',
      assigneeName: task.assignedTo?.name || 'Unassigned',
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate,
    }));

  return {
    stats: {
      totalProjects: projects.length,
      activeProjects,
      totalTasks: tasks.length,
      pendingTasks: statusDistribution.Todo,
      inProgressTasks: statusDistribution['In Progress'],
      inReviewTasks: statusDistribution['In Review'],
      completedTasks: statusDistribution.Completed,
      highPriorityIssues: highPriorityCount,
      criticalIssues: criticalCount,
    },
    statusDistribution,
    projectProgress,
    weeklyActivity: insightsEnabled ? buildWeeklyActivity(tasks) : [],
    highPriorityTasks,
    recentActivity: buildRecentActivity(tasks, projects),
    insights: {
      enabled: insightsEnabled,
      plan: plan.id,
      completionRate:
        tasks.length > 0
          ? Math.round((statusDistribution.Completed / tasks.length) * 100)
          : 0,
      overdueCount: insightsEnabled
        ? tasks.filter(
            (task) =>
              task.status !== 'Completed' &&
              task.dueDate &&
              new Date(task.dueDate) < new Date(),
          ).length
        : null,
    },
  };
}
