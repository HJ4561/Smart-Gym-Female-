// Import zod for declarative form validation.
import { z } from 'zod';

// Validation rules of the reset-password form; they match the change-password form, and the backend repeats and extends them.
export const resetPasswordSchema = z
  .object({
    // The new password needs a minimum length and may not contain spaces.
    newPassword: z
      .string()
      .min(8, 'Your new password must be at least 8 characters long.')
      .max(64, 'Your new password must be at most 64 characters long.')
      .refine((value) => !/\s/.test(value), 'Your new password cannot contain spaces.'),
    // The confirmation is compared with the new password below.
    confirmPassword: z.string().min(1, 'Please repeat your new password.'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: 'The two passwords do not match.',
    path: ['confirmPassword'],
  });
