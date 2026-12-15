// Import the HTTP helper and the model builder.
import { apiGet } from './httpClient';
import { buildCoachStudents } from '../utils/buildCoachStudentsModel';
import { buildCoachStudentDetail } from '../utils/buildCoachStudentDetailModel';

// Load the members who follow the courses of the coach and the members who booked 1-on-1 sessions.
// The backend narrows the list: "q" searches the name, the email and the course, "course" is the id of a course and "status" the state of the enrolment.
export async function getCoachStudents({ q = '', course = '', status = '', signal } = {}) {
  return buildCoachStudents(await apiGet('/coach/students/', { query: { q: q.trim(), course, status }, signal }));
}

// Load the progress and the insights of one student: membership, courses, 1-on-1 sessions, classes, activity figures, personal records and recent workouts.
export async function getCoachStudent(memberId, { signal } = {}) {
  return buildCoachStudentDetail(await apiGet(`/coach/students/${encodeURIComponent(memberId)}/`, { signal }));
}
