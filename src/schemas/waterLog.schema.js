// Import zod for declarative form validation.
import { z } from 'zod';
import { t as tr } from '../i18n/translate';

// Smallest and largest amount of water that can be added in one step, in millilitres.
export const WATER_MIN_ML = 50;
export const WATER_MAX_ML = 5000;

// Validation rules of the custom water field: digits only, as a whole number inside the allowed range.
export const waterLogSchema = z.object({
  amount: z
    .string()
    .trim()
    .refine((value) => /^\d{1,5}$/.test(value) && Number(value) >= WATER_MIN_ML && Number(value) <= WATER_MAX_ML, {
      message: tr(`Enter an amount between ${WATER_MIN_ML} and ${WATER_MAX_ML} ml.`),
    }),
});
