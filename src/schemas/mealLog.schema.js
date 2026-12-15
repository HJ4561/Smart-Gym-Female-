// Import zod for declarative form validation.
import { z } from 'zod';

// Meal types a member can pick; they are the types the backend accepts.
export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack', 'pre_workout', 'post_workout'];

// Validate one macro value: a whole number of grams between 0 and 999.
const macroField = (label) =>
  z
    .string()
    .trim()
    .regex(/^\d{1,3}$/, `Enter the ${label} in whole grams.`);

// Validation rules of the meal form on the nutrition page.
export const mealLogSchema = z
  .object({
    // Name of the meal.
    name: z.string().trim().min(2, 'Please name the meal.').max(60, 'Please keep the name under 60 characters.'),
    // Type of the meal.
    type: z.enum(MEAL_TYPES, { error: 'Please choose a meal type.' }),
    // Macronutrients in grams.
    protein: macroField('protein'),
    carbs: macroField('carbs'),
    fat: macroField('fat'),
  })
  // A meal must contain at least some macros, otherwise its calories would be zero.
  .refine((meal) => Number(meal.protein) + Number(meal.carbs) + Number(meal.fat) > 0, {
    message: 'Enter at least one macro greater than zero.',
    path: ['protein'],
  });
