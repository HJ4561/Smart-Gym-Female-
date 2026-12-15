// Import zod for declarative form validation.
import { z } from 'zod';
import { t as tr } from '../i18n/translate';

// Effort levels (rate of perceived exertion) a member can pick for a set.
export const RPE_VALUES = ['10', '9', '8', '7', '6'];

// Validation rules of the set logger on the machine guide.
export const setLogSchema = z.object({
  // Weight in kilograms: up to three digits with an optional single decimal, and greater than zero.
  weight: z
    .string()
    .trim()
    .regex(/^\d{1,3}(\.\d)?$/, tr('Enter the weight in kg, for example 42.5.'))
    .refine((value) => Number(value) > 0, tr('Weight must be greater than zero.')),
  // Repetitions are a whole number between 1 and 50.
  reps: z
    .string()
    .trim()
    .regex(/^\d{1,2}$/, tr('Enter the reps as a whole number.'))
    .refine((value) => Number(value) >= 1 && Number(value) <= 50, tr('Reps must be between 1 and 50.')),
  // Effort must be one of the predefined levels.
  rpe: z.enum(RPE_VALUES, { error: tr('Please choose an effort level.') }),
});
