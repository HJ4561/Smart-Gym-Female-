// Import zod for declarative form validation.
import { z } from 'zod';
// Import the helper that adds the character check of a shared field rule to a schema.
import { refineAllowedCharacters } from './ruleRefinement';
// Import the shared Saudi mobile number check.
import { isSaudiMobile, SAUDI_MOBILE_MESSAGE } from '../utils/saudiMobile';
import { t as tr } from '../i18n/translate';

// Allowed values of the gender field.
export const GENDER_VALUES = ['female', 'male', 'other'];

// Validation rules of the details step; the backend repeats these checks and adds its own password rules.
export const joinDetailsSchema = z.object({
  // Iqama number: 10 digits starting with 2.
  iqamaNumber: z
    .string()
    .trim()
    .regex(/^2\d{9}$/, tr('Iqama number must be 10 digits starting with 2.')),
  // Full name must contain at least two characters.
  fullName: refineAllowedCharacters(z.string().trim().min(2, tr('Please enter your full name.')).max(60, tr('Name is too long.')), { kind: 'personName' }),
  // Email is required and becomes the member login.
  email: z.email(tr('Please enter a valid email address.')).max(254, tr('The email address is too long.')),
  // Phone must be a Saudi mobile number, as the backend requires for a signup.
  phone: z.string().trim().refine(isSaudiMobile, SAUDI_MOBILE_MESSAGE),
  // Age is a whole number.
  age: z
    .string()
    .trim()
    .regex(/^\d{1,3}$/, tr('Please enter your age as a whole number.'))
    .refine((value) => Number(value) >= 1 && Number(value) <= 120, tr('Please enter a valid age.')),
  // Gender must be one of the predefined options.
  gender: z.enum(GENDER_VALUES, { error: tr('Please choose an option.') }),
  // Address is optional.
  address: z.string().trim().max(150, tr('Please keep the address under 150 characters.')),
  // Referral code is optional: empty, or 4 to 12 letters or digits.
  referralCode: z
    .string()
    .trim()
    .refine((value) => value === '' || /^[A-Za-z0-9]{4,12}$/.test(value), tr('Enter the referral code as it was shared with you.'))
    .optional(),
  // Password becomes the member login password: at least 8 characters and not only digits.
  password: z
    .string()
    .min(8, tr('Password must be at least 8 characters.'))
    .max(64, tr('Password must be at most 64 characters.'))
    .refine((value) => !/\s/.test(value), tr('Password cannot contain spaces.'))
    .refine((value) => !/^\d+$/.test(value), tr('Password cannot be only numbers.')),
});
