import { Project } from '../models/Project.model.js';
import { Task } from '../models/Task.model.js';
import { TaskComment } from '../models/TaskComment.model.js';
import { AppError } from '../utils/AppError.js';

function idOf(value) {
  return value?._id?.toString() || value?.toString();
}

async function getAccessibleTask(taskId, userId) {
  const task = await Task.findById(taskId).select('project');
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  const project = await Project.findById(task.project).select('owner members');
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  const canAccess =
    idOf(project.owner) === idOf(userId) ||
    project.members.some((memberId) => idOf(memberId) === idOf(userId));
  if (!canAccess) {
    throw new AppError('You do not have access to this task.', 403);
  }

  return task;
}

function serializeComment(comment) {
  return {
    id: comment._id.toString(),
    task: idOf(comment.task),
    author: {
      id: idOf(comment.author),
      name: comment.author.name,
    },
    body: comment.body,
    createdAt: comment.createdAt,
  };
}

export async function createTaskComment(taskId, userId, body) {
  const task = await getAccessibleTask(taskId, userId);
  const comment = await TaskComment.create({
    task: task._id,
    author: userId,
    body,
  });
  await comment.populate('author', 'name');
  return serializeComment(comment);
}

export async function listTaskComments(taskId, userId) {
  await getAccessibleTask(taskId, userId);
  const comments = await TaskComment.find({ task: taskId })
    .populate('author', 'name')
    .sort({ createdAt: 1 });
  return comments.map(serializeComment);
}

export async function deleteTaskComment(commentId, userId) {
  const comment = await TaskComment.findById(commentId)
    .populate({
      path: 'task',
      select: 'project',
      populate: {
        path: 'project',
        select: 'owner members',
      },
    })
    .populate('author', 'name');

  if (!comment) {
    throw new AppError('Comment not found.', 404);
  }
  if (!comment.task) {
    throw new AppError('Task not found.', 404);
  }
  if (!comment.task.project) {
    throw new AppError('Project not found.', 404);
  }

  const project = comment.task.project;
  const canAccess =
    idOf(project.owner) === idOf(userId) ||
    project.members.some((memberId) => idOf(memberId) === idOf(userId));
  if (!canAccess) {
    throw new AppError('You do not have access to this task.', 403);
  }
  if (idOf(comment.author) !== idOf(userId)) {
    throw new AppError('Only the comment author can delete this comment.', 403);
  }

  await comment.deleteOne();
}
