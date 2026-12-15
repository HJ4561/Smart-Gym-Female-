// Import the API call and the shared hook.
import { getCoachStudent } from '../api/coachStudents.api';
import { useRefreshableResource } from './useRefreshableResource';

// Fetcher of the resource hook: it receives the params object and calls the student endpoint.
const loadStudent = ({ id, signal }) => getCoachStudent(id, { signal });

// Own one student of the coach: the loaded detail, the loading and error state and whether the member is unknown to the coach.
export function useCoachStudent(memberId) {
  const resource = useRefreshableResource(loadStudent, { id: memberId });
  return {
    student: resource.data,
    loading: resource.loading,
    error: resource.error,
    isNotFound: resource.error?.status === 404,
    reload: resource.reload,
  };
}
