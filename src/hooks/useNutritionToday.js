// Import the API calls and the resource hook.
import { getNutritionPlans, getNutritionProfile } from '../api/nutritionPortal.api';
import { useRefreshableResource } from './useRefreshableResource';

// Load the counters of the nutritionist and the plans that wait for review; "refresh" reloads both quietly without hiding the numbers that are shown.
export function useNutritionToday() {
  const profile = useRefreshableResource(getNutritionProfile);
  const plans = useRefreshableResource(getNutritionPlans, { status: 'to_review' });
  const refresh = () => {
    profile.refresh();
    plans.refresh();
  };
  return { profile, plans, refresh };
}
