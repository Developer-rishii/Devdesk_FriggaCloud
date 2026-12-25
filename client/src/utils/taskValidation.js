import { z } from 'zod';

export const taskFormSchema = z.object({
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
  project: z.string().min(1, 'Select a project'),
  assignedTo: z.string().nullable(),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']),
  status: z.enum(['Todo', 'In Progress', 'In Review', 'Completed']),
  dueDate: z.string(),
});
