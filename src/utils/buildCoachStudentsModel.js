// Import the number reader shared with the other models.
import { toNumber } from './buildDashboardModel';

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Build one enrolment of a member in a course of the coach; the progress is kept between 0 and 100.
function buildEnrolment(raw) {
  const source = isObject(raw) ? raw : {};
  const completedDays = toNumber(source.completed_days);
  const totalDays = toNumber(source.total_days);
  const progress = Math.min(100, Math.max(0, Math.round(toNumber(source.progress_percent))));
  return {
    id: source.id ?? null,
    memberId: source.member_id ?? null,
    name: toText(source.name),
    email: toText(source.email),
    course: toText(source.course),
    courseId: source.course_id ?? null,
    status: toText(source.status).toLowerCase(),
    enrolledAt: toText(source.enrolled_at),
    completedDays,
    totalDays,
    progress,
    completed: progress === 100 || (totalDays > 0 && completedDays >= totalDays),
  };
}

// Build one member who booked 1-on-1 sessions with the coach.
function buildClient(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    memberId: source.member_id ?? null,
    name: toText(source.name),
    email: toText(source.email),
    sessions: toNumber(source.sessions),
    completed: toNumber(source.completed),
  };
}

// Build the answer of the students endpoint into { enrolments, clients }; it never throws for missing or wrongly typed parts.
export function buildCoachStudents(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    enrolments: (Array.isArray(source.enrolments) ? source.enrolments : []).filter(isObject).map(buildEnrolment),
    clients: (Array.isArray(source.clients) ? source.clients : []).filter(isObject).map(buildClient),
  };
}
