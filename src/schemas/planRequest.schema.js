// Import zod for declarative form validation.
import { z } from 'zod';
// Import the goals a member can choose from.
import { GOALS } from '../utils/buildNutritionModel';

// Validation rules of the plan request form: one of the offered goals must be chosen.
export const planRequestSchema = z.object({
  goal: z.enum(
    GOALS.map((goal) => goal.value),
    { error: 'Please choose a goal.' },
  ),
});
