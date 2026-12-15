// Import the API call and the resource hook.
import { getDeskToday } from '../api/deskToday.api';
import { useRefreshableResource } from './useRefreshableResource';

// Load the counters of the day and keep them fresh: the page can refresh them quietly without hiding the numbers that are already shown.
export function useDeskToday() {
  return useRefreshableResource(getDeskToday);
}
