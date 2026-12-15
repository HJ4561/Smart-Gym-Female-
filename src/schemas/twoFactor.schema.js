// Import zod for declarative form validation.
import { z } from 'zod';
import { t as tr } from '../i18n/translate';

// Shape of a backup code: two groups of four letters or digits with an optional hyphen; case is ignored.
const BACKUP_CODE = /^[a-z0-9]{4}-?[a-z0-9]{4}$/i;
// Shape of a code of an authenticator app or of an email: six digits.
const SIX_DIGITS = /^\d{6}$/;

// A code that is either six digits or a backup code, as asked at sign-in and before sensitive changes.
const codeOrBackupCode = z
  .string()
  .trim()
  .min(1, tr('Enter a 6-digit code or a backup code.'))
  .refine((value) => SIX_DIGITS.test(value) || BACKUP_CODE.test(value), tr('Enter a 6-digit code or a backup code.'));

// A password that must be filled in; the backend decides whether it is correct.
const requiredPassword = z.string().min(1, tr('Please enter your password.')).max(128, tr('The password is too long.'));

// Code step of the sign-in: a 6-digit code or a backup code.
export const signInCodeSchema = z.object({ code: codeOrBackupCode });

// Code step of a set-up: exactly six digits.
export const setupCodeSchema = z.object({
  code: z.string().trim().regex(SIX_DIGITS, tr('Enter the 6-digit code.')),
});

// First step of turning 2-step verification on or switching its method: the password and the chosen method.
export const enableTwoFactorSchema = z.object({
  password: requiredPassword,
  method: z.enum(['totp', 'email'], tr('Choose a method.')),
});

// Turning 2-step verification off: the password and a current code or a backup code.
export const disableTwoFactorSchema = z.object({ password: requiredPassword, code: codeOrBackupCode });

// Creating new backup codes: a current code or a backup code.
export const renewBackupCodesSchema = z.object({ code: codeOrBackupCode });
