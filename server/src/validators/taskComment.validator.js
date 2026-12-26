import mongoose from 'mongoose';
import { z } from 'zod';

export const taskCommentIdSchema = z.object({
  id: z.string().refine(mongoose.isValidObjectId, 'Invalid task ID'),
});

export const commentIdSchema = z.object({
  id: z.string().refine(mongoose.isValidObjectId, 'Invalid comment ID'),
});

export const createTaskCommentSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, 'Comment cannot be empty')
    .max(2000, 'Comment cannot exceed 2000 characters'),
});
