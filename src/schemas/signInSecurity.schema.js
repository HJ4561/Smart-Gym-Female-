// Import zod for declarative form validation.
import { z } from 'zod';
import { t as tr } from '../i18n/translate';

// Validation rules of the sign-in security form: the admin confirms every change with the own password.
export const signInSecuritySchema = z.object({
  password: z.string().min(1, tr('Please enter your password.')).max(128, tr('The password is too long.')),
});
