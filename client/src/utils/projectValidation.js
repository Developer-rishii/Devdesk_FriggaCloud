import { z } from 'zod';

export const projectFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Project name must be at least 2 characters')
      .max(120, 'Project name cannot exceed 120 characters'),
    description: z
      .string()
      .max(2000, 'Description cannot exceed 2000 characters'),
    startDate: z.string(),
    deadline: z.string(),
    status: z.enum(['planning', 'active', 'on_hold', 'completed']),
    progress: z.coerce
      .number()
      .int('Progress must be a whole number')
      .min(0, 'Progress cannot be below 0')
      .max(100, 'Progress cannot exceed 100'),
  })
  .refine(
    ({ startDate, deadline }) =>
      !startDate || !deadline || deadline >= startDate,
    {
      message: 'Deadline cannot be before the start date',
      path: ['deadline'],
    },
  );

export const projectMemberSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});
