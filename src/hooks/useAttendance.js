// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getAttendance } from '../api/attendance.api';

// Load the data of the attendance page.
export function useAttendance() {
  return useApiResource(getAttendance);
}
