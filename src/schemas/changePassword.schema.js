// Import zod for declarative form validation.
import { z } from 'zod';
import { t as tr } from '../i18n/translate';

// Validation rules of the change-password form; the backend repeats and extends them and its messages are authoritative.
export const changePasswordSchema = z
  .object({
    // The current (or temporary) password must be filled in.
    oldPassword: z.string().min(1, tr('Please enter your current password.')).max(128, tr('The password is too long.')),
    // The new password needs a minimum length; the backend also rejects common and numeric-only passwords.
    newPassword: z
      .string()
      .min(8, tr('Your new password must be at least 8 characters long.'))
      .max(64, tr('Your new password must be at most 64 characters long.'))
      .refine((value) => !/\s/.test(value), tr('Your new password cannot contain spaces.')),
    // The confirmation is compared with the new password below.
    confirmPassword: z.string().min(1, tr('Please repeat your new password.')),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: tr('The two passwords do not match.'),
    path: ['confirmPassword'],
  });
