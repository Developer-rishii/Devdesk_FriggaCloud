import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name cannot exceed 80 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .email('Please provide a valid email address')
    .toLowerCase(),
  password: z
    .string({ required_error: 'Password is required' })
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password cannot exceed 128 characters')
    .refine(
      (password) => Buffer.byteLength(password, 'utf8') <= 72,
      'Password cannot exceed 72 UTF-8 bytes'
    ),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .email('Please provide a valid email address')
    .toLowerCase(),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required')
    .refine(
      (password) => Buffer.byteLength(password, 'utf8') <= 72,
      'Password cannot exceed 72 UTF-8 bytes'
    ),
});

const imageStringSchema = z
  .string()
  .max(3_000_000, 'Image payload is too large (max ~2MB)')
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('data:image/') ||
      val.startsWith('https://') ||
      val.startsWith('http://'),
    'Must be a valid image data URL or HTTP(S) URL'
  );

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(80, 'Name cannot exceed 80 characters')
      .optional(),
    avatarUrl: imageStringSchema.optional(),
    coverUrl: imageStringSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one profile field must be provided',
  });

export const verifyLoginOtpSchema = z.object({
  challengeId: z.string().uuid('Invalid sign-in challenge.'),
  code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit verification code.'),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .email('Please provide a valid email address')
    .toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Invalid or expired password reset token.'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password cannot exceed 128 characters')
    .refine(
      (password) => Buffer.byteLength(password, 'utf8') <= 72,
      'Password cannot exceed 72 UTF-8 bytes'
    ),
});

export const linkGoogleSchema = z.object({
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required'),
});
