// Import the number reader shared with the other models.
import { toNumber } from './buildDashboardModel';

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');
// Convert a value into a list of plain objects; anything else becomes an empty list.
const toObjects = (value) => (Array.isArray(value) ? value.filter(isObject) : []);
// Read a number that may be missing; a missing or unreadable value gives null instead of zero.
const toOptionalNumber = (value) => (value === undefined || value === null || value === '' ? null : toNumber(value, null));

// Build the member of the page: identity, contact details and the moment of joining.
function buildMember(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    id: source.id ?? null,
    name: toText(source.name),
    email: toText(source.email),
    phone: toText(source.phone),
    joinedAt: toText(source.joined),
  };
}

// Build the membership of the member, or null when the member has none.
function buildMembership(raw) {
  if (!isObject(raw)) return null;
  const name = toText(raw.plan);
  if (!name) return null;
  return {
    name,
    status: toText(raw.status).toLowerCase(),
    endsAt: toText(raw.expiry_date),
    daysLeft: toOptionalNumber(raw.days_remaining),
  };
}

// Build the next lesson of a course: the first lesson that is not done yet, in the order of its week and day; a course without an open lesson has none.
function buildNextLesson(rawLessons) {
  const open = toObjects(rawLessons)
    .filter((lesson) => lesson.done !== true)
    .map((lesson) => ({ week: toOptionalNumber(lesson.week), day: toOptionalNumber(lesson.day), title: toText(lesson.title) }))
    .sort((a, b) => (a.week ?? Infinity) - (b.week ?? Infinity) || (a.day ?? Infinity) - (b.day ?? Infinity));
  return open[0] ?? null;
}

// Build one course the member follows with the coach: its title, the lessons done out of the total, the progress in percent (kept between 0 and 100) and the next lesson.
function buildCourse(raw) {
  const source = isObject(raw) ? raw : {};
  const completedLessons = toNumber(source.done);
  const totalLessons = toNumber(source.total);
  const given = toOptionalNumber(source.progress_percent);
  const computed = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;
  return {
    id: source.course_id ?? null,
    title: toText(source.course),
    completedLessons,
    totalLessons,
    progress: Math.min(100, Math.max(0, Math.round(given ?? computed))),
    nextLesson: buildNextLesson(source.lessons),
  };
}

// Build one 1-on-1 session between the member and the coach.
function buildSession(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    id: source.id ?? null,
    status: toText(source.status).toLowerCase(),
    scheduledAt: toText(source.scheduled_at),
    focusArea: toText(source.focus_area),
  };
}

// Build one group class of the coach in which the member is enrolled; the day is 0 for Monday up to 6 for Sunday.
function buildClass(raw) {
  const source = isObject(raw) ? raw : {};
  const day = toOptionalNumber(source.day);
  return {
    id: source.class_id ?? source.id ?? null,
    name: toText(source.name),
    day: day !== null && day >= 0 && day <= 6 ? Math.floor(day) : null,
    startTime: toText(source.start_time),
    status: toText(source.status).toLowerCase(),
  };
}

// Build the activity figures of the member; a missing figure counts as zero and a missing last visit stays empty.
function buildInsights(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    visits30: toNumber(source.visits_30d),
    workouts30: toNumber(source.workouts_30d),
    tonnage30: toNumber(source.tonnage_30d_kg),
    lastVisitAt: toText(source.last_visit),
    sessionsCompleted: toNumber(source.sessions_completed),
    sessionsMissed: toNumber(source.sessions_missed),
    upcomingSessions: toNumber(source.upcoming_sessions),
  };
}

// Build one personal record: the best weight, the repetitions and the estimated one-repetition maximum of an exercise.
function buildRecord(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    exercise: toText(source.exercise),
    weight: toNumber(source.best_weight_kg),
    reps: toNumber(source.best_reps),
    oneRepMax: toNumber(source.estimated_1rm),
    achievedAt: toText(source.achieved_at),
  };
}

// Build one finished workout of the member.
function buildWorkout(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    id: source.id ?? null,
    name: toText(source.name),
    completedAt: toText(source.completed_at),
    sets: toNumber(source.sets),
    tonnage: toNumber(source.tonnage_kg),
    minutes: toNumber(source.minutes),
  };
}

// Build the answer of the student endpoint into the plain object of the page; it never throws for missing or wrongly typed parts.
export function buildCoachStudentDetail(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    member: buildMember(source.member),
    membership: buildMembership(source.membership),
    courses: toObjects(source.courses).map(buildCourse),
    sessions: toObjects(source.sessions).map(buildSession),
    classes: toObjects(source.classes).map(buildClass),
    insights: buildInsights(source.insights),
    records: toObjects(source.records).map(buildRecord),
    workouts: toObjects(source.recent_workouts).map(buildWorkout),
  };
}
