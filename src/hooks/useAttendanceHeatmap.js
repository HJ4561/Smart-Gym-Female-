// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getHeatmap } from '../api/attendance.api';

// Adapt the call to the single options object the generic loader passes; declared once so the loader sees a stable function.
const fetchHeatmap = ({ year, signal }) => getHeatmap(year, { signal });

// Load the heatmap of a year; choosing another year loads it and cancels the request of the previous one.
export function useAttendanceHeatmap(year) {
  return useApiResource(fetchHeatmap, { year });
}
