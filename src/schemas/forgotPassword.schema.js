// Import zod for declarative form validation.
import { z } from 'zod';
import { t as tr } from '../i18n/translate';

// Validation rules of the forgot-password form; the email follows the same rules as the sign-in email.
export const forgotPasswordSchema = z.object({
  email: z.email(tr('Please enter a valid email address.')).max(254, tr('The email address is too long.')),
});
