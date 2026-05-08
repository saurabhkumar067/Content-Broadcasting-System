import { z } from 'zod';

export const loginSchema = z.object({
  email:    z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').min(6, 'Password must be at least 6 characters'),
});

export const uploadContentSchema = z
  .object({
    title:            z.string().min(1, 'Title is required').max(120, 'Title is too long'),
    subject:          z.string().min(1, 'Subject is required'),
    description:      z.string().max(500, 'Description is too long').optional(),
    startTime:        z.string().min(1, 'Start time is required'),
    endTime:          z.string().min(1, 'End time is required'),
    rotationDuration: z
      .string()
      .optional()
      .transform((v) => (v ? Number(v) : 20))
      .pipe(z.number().min(5, 'Minimum 5 seconds').max(3600, 'Maximum 1 hour')),
  })
  .refine(
    (data) => {
      if (!data.startTime || !data.endTime) return true;
      return new Date(data.endTime) > new Date(data.startTime);
    },
    { message: 'End time must be after start time', path: ['endTime'] }
  );

export const rejectSchema = z.object({
  reason: z.string().min(1, 'Rejection reason is required').min(10, 'Please provide a meaningful reason (min 10 characters)'),
});
