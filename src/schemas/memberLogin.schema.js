// Import zod for declarative form validation.
import { z } from 'zod';
import { t as tr } from '../i18n/translate';

// Validation rules of the member sign-in form; the backend repeats these checks and decides whether the credentials are correct.
export const memberLoginSchema = z.object({
  // The email address chosen during signup is the member login name.
  email: z.email(tr('Please enter a valid email address.')).max(254, tr('The email address is too long.')),
  // The password must be filled in; its strength was already enforced when the account was created.
  password: z.string().min(1, tr('Please enter your password.')).max(128, tr('The password is too long.')),
});
