// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getNutritionists } from '../api/nutrition.api';

// Load the directory of nutrition specialists.
export function useNutrition() {
  return useApiResource(getNutritionists);
}
