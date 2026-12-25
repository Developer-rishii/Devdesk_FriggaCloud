import mongoose from 'mongoose';
import { z } from 'zod';

const optionalDate = z.union([z.iso.datetime(), z.null()]).optional();

const projectFields = {
  name: z
    .string()
    .trim()
    .min(2, 'Project name must be at least 2 characters')
    .max(120, 'Project name cannot exceed 120 characters'),
  description: z
    .string()
    .trim()
    .max(2000, 'Description cannot exceed 2000 characters')
    .optional(),
  startDate: optionalDate,
  deadline: optionalDate,
  status: z.enum(['planning', 'active', 'on_hold', 'completed']),
  progress: z.number().int().min(0).max(100),
};

function validateDateRange(project) {
  if (
    project.startDate &&
    project.deadline &&
    new Date(project.deadline) < new Date(project.startDate)
  ) {
    return false;
  }
  return true;
}

export const createProjectSchema = z
  .object({
    name: projectFields.name,
    description: projectFields.description,
    startDate: projectFields.startDate,
    deadline: projectFields.deadline,
    status: projectFields.status.optional(),
    progress: projectFields.progress.optional(),
  })
  .refine(validateDateRange, {
    message: 'Deadline cannot be before the start date',
    path: ['deadline'],
  });

export const updateProjectSchema = z
  .object(projectFields)
  .partial()
  .refine((project) => Object.keys(project).length > 0, {
    message: 'At least one project field must be provided',
  })
  .refine(validateDateRange, {
    message: 'Deadline cannot be before the start date',
    path: ['deadline'],
  });

export const projectIdSchema = z.object({
  id: z.string().refine(mongoose.isValidObjectId, 'Invalid project ID'),
});

export const addProjectMemberSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});
