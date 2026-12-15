// Import zod for declarative form validation.
import { z } from 'zod';

// Validation rules of the sign-in security form: the admin confirms every change with the own password.
export const signInSecuritySchema = z.object({
  password: z.string().min(1, 'Please enter your password.').max(128, 'The password is too long.'),
});
