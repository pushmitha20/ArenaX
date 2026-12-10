import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Enter your username.'),
  password: z.string().min(1, 'Enter your password.'),
});
export const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, 'Enter your first name.')
      .max(80, 'Use at most 80 characters.'),
    lastName: z
      .string()
      .trim()
      .min(1, 'Enter your last name.')
      .max(80, 'Use at most 80 characters.'),
    username: z
      .string()
      .trim()
      .min(3, 'Use at least 3 characters.')
      .max(40, 'Use at most 40 characters.')
      .regex(/^[a-zA-Z0-9_.-]+$/, 'Use letters, numbers, dots, underscores or hyphens.'),
    email: z.string().trim().pipe(z.email('Enter a valid email address.')),
    password: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .max(128, 'Use at most 128 characters.'),
    confirmPassword: z.string().min(1, 'Confirm your password.'),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: 'Passwords must match.',
    path: ['confirmPassword'],
  });
export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
