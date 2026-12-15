// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getNutritionistById } from '../api/nutrition.api';

// Load one specialist for the profile page; a missing specialist arrives as an error with status 404.
export function useNutritionistProfile(id) {
  return useApiResource(getNutritionistById, { id });
}
