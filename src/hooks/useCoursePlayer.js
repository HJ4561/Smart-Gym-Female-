// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getCoursePlayer } from '../api/coursePlayer.api';

// Load the player of one course; an empty course identifier is sent as undefined, so it is dropped and the first unfinished course opens.
export function useCoursePlayer(courseId) {
  return useApiResource(getCoursePlayer, { courseId: courseId || undefined });
}
