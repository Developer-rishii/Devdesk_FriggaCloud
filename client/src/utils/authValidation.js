import { z } from 'zod';

export const registerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name cannot exceed 80 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password cannot exceed 128 characters')
    .refine(
      (password) => new TextEncoder().encode(password).length <= 72,
      'Password cannot exceed 72 UTF-8 bytes',
    ),
});

export const loginFormSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .refine(
      (password) => new TextEncoder().encode(password).length <= 72,
      'Password cannot exceed 72 UTF-8 bytes',
    ),
});
