import { Project } from '../models/Project.model.js';
import { Task } from '../models/Task.model.js';
import { TaskComment } from '../models/TaskComment.model.js';
import { User } from '../models/User.model.js';
import { AppError } from '../utils/AppError.js';

function idOf(value) {
  return value?._id?.toString() || value?.toString();
}

function serializePerson(value) {
  if (!value) return null;
  if (value.name) {
    return {
      id: idOf(value),
      name: value.name,
      email: value.email,
    };
  }
  return idOf(value);
}

function serializeTask(task) {
  return {
    id: idOf(task),
    title: task.title,
    description: task.description,
    type: task.type,
    project: task.project?.name
      ? {
          id: idOf(task.project),
          name: task.project.name,
          owner: serializePerson(task.project.owner),
        }
      : idOf(task.project),
    assignedTo: serializePerson(task.assignedTo),
    createdBy: serializePerson(task.createdBy),
    priority: task.priority,
    status: task.status,
    dueDate: task.dueDate,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function getVisibleProject(projectId, userId) {
  const project = await Project.findById(projectId)
    .populate('owner', 'name email')
    .populate('members', 'name email');

  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  const ownerId = idOf(project.owner);
  const memberIds = (project.members || []).map(idOf);
  if (ownerId !== idOf(userId) && !memberIds.includes(idOf(userId))) {
    throw new AppError('You do not have access to this project.', 403);
  }

  return project;
}

async function getVisibleTask(taskId, userId) {
  const task = await Task.findById(taskId)
    .populate({
      path: 'project',
      select: 'name owner members',
      populate: {
        path: 'owner',
        select: 'name email',
      },
    })
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email');

  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  const project = task.project;
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  const ownerId = idOf(project.owner);
  const memberIds = (project.members || []).map(idOf);
  if (ownerId !== idOf(userId) && !memberIds.includes(idOf(userId))) {
    throw new AppError('You do not have access to this task.', 403);
  }

  return task;
}

function requireEditPermission(task, userId) {
  const project = task.project;
  const ownerId = idOf(project.owner);
  if (idOf(task.createdBy) !== idOf(userId) && ownerId !== idOf(userId)) {
    throw new AppError(
      'Only the task creator or project owner can make this change.',
      403,
    );
  }
}

async function validateAssignee(project, assignedTo) {
  if (!assignedTo) return null;

  const allowedIds = [
    idOf(project.owner),
    ...(project.members || []).map(idOf),
  ];
  if (!allowedIds.includes(idOf(assignedTo))) {
    throw new AppError(
      'Assigned user must be the project owner or a project member.',
      400,
    );
  }

  const user = await User.findById(assignedTo);
  if (!user) {
    throw new AppError('Assigned user not found.', 404);
  }
  return user._id;
}

export async function createTask(input, userId) {
  const project = await getVisibleProject(input.project, userId);
  const assignedTo = await validateAssignee(project, input.assignedTo);

  const task = await Task.create({
    ...input,
    project: project._id,
    assignedTo,
    createdBy: userId,
  });

  await task.populate('project', 'name');
  await task.populate('assignedTo', 'name email');
  await task.populate('createdBy', 'name email');
  return serializeTask(task);
}

export async function listTasks(userId, filters) {
  const visibleProjects = await Project.find({
    $or: [{ owner: userId }, { members: userId }],
  }).select('_id');

  const projectIds = visibleProjects.map((project) => project._id);
  if (projectIds.length === 0) return [];

  const query = { project: { $in: projectIds } };
  if (filters.project) {
    await getVisibleProject(filters.project, userId);
    query.project = filters.project;
  }
  if (filters.status) query.status = filters.status;
  if (filters.priority) query.priority = filters.priority;
  if (filters.assignedTo) query.assignedTo = filters.assignedTo;
  if (filters.search) {
    query.title = { $regex: escapeRegex(filters.search), $options: 'i' };
  }

  let taskQuery = Task.find(query)
    .populate('project', 'name')
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email');

  if (filters.sort === 'oldest') taskQuery = taskQuery.sort({ createdAt: 1 });
  else if (filters.sort === 'dueDate')
    taskQuery = taskQuery.sort({ dueDate: 1, createdAt: -1 });
  else taskQuery = taskQuery.sort({ createdAt: -1 });

  const tasks = await taskQuery;
  return tasks.map(serializeTask);
}

export async function getTask(taskId, userId) {
  const task = await getVisibleTask(taskId, userId);
  return serializeTask(task);
}

export async function updateTask(taskId, userId, changes) {
  const task = await getVisibleTask(taskId, userId);
  requireEditPermission(task, userId);

  if (Object.hasOwn(changes, 'assignedTo')) {
    const project = await getVisibleProject(task.project._id, userId);
    changes.assignedTo = await validateAssignee(project, changes.assignedTo);
  }

  Object.assign(task, changes);
  await task.save();
  await task.populate('project', 'name');
  await task.populate('assignedTo', 'name email');
  await task.populate('createdBy', 'name email');
  return serializeTask(task);
}

export async function updateTaskStatus(taskId, userId, status) {
  const task = await getVisibleTask(taskId, userId);
  const assigneeId = idOf(task.assignedTo);
  const projectOwnerId = idOf(task.project.owner);
  const isCreator = idOf(task.createdBy) === idOf(userId);

  if (
    assigneeId !== idOf(userId) &&
    projectOwnerId !== idOf(userId) &&
    !isCreator
  ) {
    throw new AppError(
      'Only the assignee, task creator, or project owner can update status.',
      403,
    );
  }

  task.status = status;
  await task.save();
  await task.populate('project', 'name');
  await task.populate('assignedTo', 'name email');
  await task.populate('createdBy', 'name email');
  return serializeTask(task);
}

export async function deleteTask(taskId, userId) {
  const task = await getVisibleTask(taskId, userId);
  requireEditPermission(task, userId);
  await TaskComment.deleteMany({ task: task._id });
  await task.deleteOne();
}
