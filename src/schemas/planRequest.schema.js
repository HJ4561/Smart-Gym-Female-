// Import zod for declarative form validation.
import { z } from 'zod';
// Import the goals a member can choose from.
import { GOALS } from '../utils/buildNutritionModel';
import { t as tr } from '../i18n/translate';

// Validation rules of the plan request form: one of the offered goals must be chosen.
export const planRequestSchema = z.object({
  goal: z.enum(
    GOALS.map((goal) => goal.value),
    { error: tr('Please choose a goal.') },
  ),
});
