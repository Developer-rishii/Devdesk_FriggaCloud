import mongoose from 'mongoose';
import { z } from 'zod';

const objectId = z
  .string()
  .refine((value) => mongoose.isValidObjectId(value), 'Invalid ID');

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Title must be at least 2 characters')
    .max(200, 'Title cannot exceed 200 characters'),
  description: z
    .string()
    .trim()
    .max(4000, 'Description cannot exceed 4000 characters')
    .optional(),
  type: z.enum(['Task', 'Bug']).optional(),
  project: objectId,
  assignedTo: z.union([objectId, z.null()]).optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']).optional(),
  status: z.enum(['Todo', 'In Progress', 'In Review', 'Completed']).optional(),
  dueDate: z.union([z.iso.datetime(), z.null()]).optional(),
});

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, 'Title must be at least 2 characters')
      .max(200, 'Title cannot exceed 200 characters'),
    description: z
      .string()
      .trim()
      .max(4000, 'Description cannot exceed 4000 characters'),
    type: z.enum(['Task', 'Bug']),
    assignedTo: z.union([objectId, z.null()]),
    priority: z.enum(['Low', 'Medium', 'High', 'Critical']),
    status: z.enum(['Todo', 'In Progress', 'In Review', 'Completed']),
    dueDate: z.union([z.iso.datetime(), z.null()]),
  })
  .partial()
  .refine((input) => Object.keys(input).length > 0, {
    message: 'At least one task field must be provided',
  });

export const taskStatusSchema = z.object({
  status: z.enum(['Todo', 'In Progress', 'In Review', 'Completed']),
});

export const taskIdSchema = z.object({
  id: z
    .string()
    .refine((value) => mongoose.isValidObjectId(value), 'Invalid task ID'),
});

export const taskQuerySchema = z.object({
  project: z.string().optional(),
  search: z.string().trim().max(200).optional(),
  status: z.enum(['Todo', 'In Progress', 'In Review', 'Completed']).optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']).optional(),
  assignedTo: z.string().optional(),
  sort: z.enum(['newest', 'oldest', 'dueDate']).optional(),
});
