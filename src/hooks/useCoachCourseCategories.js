// Import React helpers.
import { useMemo } from 'react';
// Import the API call and the shared hook.
import { getCoachCourses } from '../api/coachCourses.api';
import { useRefreshableResource } from './useRefreshableResource';

// Load the category names of the course form from the list answer of the coach; a failed list gives no names.
export function useCoachCourseCategories() {
  const list = useRefreshableResource(getCoachCourses);
  return useMemo(() => list.data?.categories ?? [], [list.data]);
}
