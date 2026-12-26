import {
  createTaskComment,
  deleteTaskComment,
  listTaskComments,
} from '../services/taskComment.service.js';
import {
  commentIdSchema,
  createTaskCommentSchema,
  taskCommentIdSchema,
} from '../validators/taskComment.validator.js';

export async function create(req, res, next) {
  try {
    const { id: taskId } = taskCommentIdSchema.parse(req.params);
    const { body } = createTaskCommentSchema.parse(req.body);
    const comment = await createTaskComment(taskId, req.user._id, body);
    res.status(201).json({ comment });
  } catch (error) {
    next(error);
  }
}

export async function list(req, res, next) {
  try {
    const { id: taskId } = taskCommentIdSchema.parse(req.params);
    const comments = await listTaskComments(taskId, req.user._id);
    res.status(200).json({ comments });
  } catch (error) {
    next(error);
  }
}

export async function remove(req, res, next) {
  try {
    const { id: commentId } = commentIdSchema.parse(req.params);
    await deleteTaskComment(commentId, req.user._id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}
