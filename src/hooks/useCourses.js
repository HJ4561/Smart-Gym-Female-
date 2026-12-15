// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getCourses } from '../api/courses.api';

// Load the course marketplace.
export function useCourses() {
  return useApiResource(getCourses);
}
