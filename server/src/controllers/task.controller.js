import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
  updateTaskStatus,
} from '../services/task.service.js';
import {
  createTaskSchema,
  taskIdSchema,
  taskQuerySchema,
  taskStatusSchema,
  updateTaskSchema,
} from '../validators/task.validator.js';
import {
  create as createTaskCommentHandler,
  list as listTaskCommentsHandler,
} from './taskComment.controller.js';

export async function create(req, res, next) {
  try {
    const input = createTaskSchema.parse(req.body);
    const task = await createTask(input, req.user._id);
    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
}

export async function list(req, res, next) {
  try {
    const filters = taskQuerySchema.parse(req.query);
    const tasks = await listTasks(req.user._id, filters);
    res.status(200).json({ tasks });
  } catch (error) {
    next(error);
  }
}

export async function details(req, res, next) {
  try {
    const { id } = taskIdSchema.parse(req.params);
    const task = await getTask(id, req.user._id);
    res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
}

export async function update(req, res, next) {
  try {
    const { id } = taskIdSchema.parse(req.params);
    const changes = updateTaskSchema.parse(req.body);
    const task = await updateTask(id, req.user._id, changes);
    res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const { id } = taskIdSchema.parse(req.params);
    const { status } = taskStatusSchema.parse(req.body);
    const task = await updateTaskStatus(id, req.user._id, status);
    res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
}

export async function remove(req, res, next) {
  try {
    const { id } = taskIdSchema.parse(req.params);
    await deleteTask(id, req.user._id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

export const createComment = createTaskCommentHandler;
export const listComments = listTaskCommentsHandler;
