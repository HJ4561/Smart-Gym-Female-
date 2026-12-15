// Import zod for declarative form validation.
import { z } from 'zod';
import { t as tr } from '../i18n/translate';

// Meal types a member can pick; they are the types the backend accepts.
export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack', 'pre_workout', 'post_workout'];

// The limits the backend checks (apps/nutrition/serializers.py, MealLogSerializer.LIMITS).
const MACRO_LIMITS = { protein: 500, carbs: 1000, fat: 500 };
const MAX_KCAL = 5000;

// One macro in grams: empty means 0; otherwise 0 up to the limit with at most one decimal.
const macroField = (label, max) =>
  z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d{1,4}(\.\d)?$/.test(v), `${label}: use numbers with at most one decimal (e.g. 22.5).`)
    .refine((v) => v === '' || Number(v) <= max, `${label}: enter 0–${max} g.`);

// Calories in kcal: empty means "work it out from the macros"; otherwise a whole number from 1 to 5000.
const caloriesField = z
  .string()
  .trim()
  .refine((v) => v === '' || /^\d{1,4}$/.test(v), tr('Calories: enter a whole number.'))
  .refine((v) => v === '' || (Number(v) >= 1 && Number(v) <= MAX_KCAL), tr(`Calories: enter 1–${MAX_KCAL} kcal.`));

// Calories worked out from the macros (4 kcal per gram of protein or carbs, 9 per gram of fat).
export const kcalFromMacros = ({ protein, carbs, fat }) =>
  Math.round((Number(protein) || 0) * 4 + (Number(carbs) || 0) * 4 + (Number(fat) || 0) * 9);

// Validation rules of the meal form on the nutrition page.
export const mealLogSchema = z
  .object({
    // What the member ate.
    name: z.string().trim().min(2, tr('Say what you ate (at least 2 characters).')).max(200, tr('Keep it under 200 characters.')),
    // Type of the meal.
    type: z.enum(MEAL_TYPES, { error: tr('Choose which meal this is.') }),
    // Energy of the meal; optional when the macros are filled in.
    calories: caloriesField,
    // Macronutrients in grams.
    protein: macroField('Protein', MACRO_LIMITS.protein),
    carbs: macroField('Carbs', MACRO_LIMITS.carbs),
    fat: macroField('Fat', MACRO_LIMITS.fat),
  })
  // Without calories the macros must add up to something, otherwise the meal would count as 0 kcal.
  .refine((meal) => meal.calories !== '' || kcalFromMacros(meal) > 0, {
    message: tr('Enter the calories, or the protein, carbs and fat so we can work them out.'),
    path: ['calories'],
  })
  .refine((meal) => meal.calories !== '' || kcalFromMacros(meal) <= MAX_KCAL, {
    message: tr(`Those macros add up to more than ${MAX_KCAL} kcal — check the numbers.`),
    path: ['calories'],
  });
