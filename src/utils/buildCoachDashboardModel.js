// Import the builders and readers shared with the other screens.
import { toNumber } from './buildDashboardModel';
import { buildTrainerSession } from './buildTrainerSessionModel';
import { buildCoachProfile } from './buildCoachProfileModel';
import { adminTrainerHoursText } from '../data/admin/trainerHours';

// Pattern of a clock text such as "6:00" or "18:00:00" at the start of a value.
const CLOCK_PATTERN = /^\s*(\d{1,2}):(\d{2})/;

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Read a clock text from the first candidate that starts with H:MM or HH:MM and normalise it to "HH:MM"; no candidate gives an empty text.
function readClock(...candidates) {
  for (const candidate of candidates) {
    const match = typeof candidate === 'string' ? CLOCK_PATTERN.exec(candidate) : null;
    if (match && Number(match[1]) <= 23 && Number(match[2]) <= 59) return `${match[1].padStart(2, '0')}:${match[2]}`;
  }
  return '';
}

// Add minutes to a clock text; the result stays on the same day and an unreadable clock gives an empty text.
function addMinutes(clock, minutes) {
  const match = CLOCK_PATTERN.exec(clock);
  if (!match || !Number.isFinite(minutes)) return '';
  const total = Number(match[1]) * 60 + Number(match[2]) + minutes;
  if (total >= 24 * 60) return '';
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

// Read the first field of a source that holds a number; no number gives null.
function firstNumber(source, keys) {
  for (const key of keys) {
    const value = toNumber(source[key], null);
    if (value !== null) return value;
  }
  return null;
}

// Read a name that is either a text or an object with a name (or a title).
function readName(value) {
  if (isObject(value)) return toText(value.name) || toText(value.full_name) || toText(value.title);
  return toText(value);
}

// Build one class of today from a backend entry; the class is read from "item.class" when that is an object, otherwise from the entry itself.
export function buildCoachClass(item) {
  const entry = isObject(item) ? item : {};
  const source = isObject(entry.class) ? entry.class : entry;
  const dayIndex = toNumber(source.day_of_week, null);
  const dayName = Number.isInteger(dayIndex) ? adminTrainerHoursText.days[dayIndex]?.long ?? '' : '';
  const startTime = readClock(source.start_time, source.time, source.start);
  const capacity = toNumber(source.capacity, null);
  const spotsLeft = toNumber(source.spots_left, null);
  const isPaid = source.is_paid === true;
  return {
    id: source.id ?? null,
    name: toText(source.name),
    day: dayName || toText(source.day) || toText(source.day_name),
    startTime,
    endTime: readClock(source.end_time) || addMinutes(startTime, toNumber(source.duration_minutes, Number.NaN)),
    location: toText(source.location),
    booked: firstNumber(source, ['enrolled_count', 'booked_count', 'booked', 'enrolled']) ?? (capacity !== null && spotsLeft !== null ? Math.max(0, capacity - spotsLeft) : 0),
    capacity,
    isPaid,
    pricePerSession: isPaid ? toNumber(source.price_per_session, null) : null,
  };
}

// Build one recently enrolled student from a backend entry.
function buildRecentStudent(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    member: readName(source.member),
    course: readName(source.course),
    courseId: source.course_id ?? (isObject(source.course) ? source.course.id : null) ?? null,
    enrolledAt: toText(source.enrolled_at),
  };
}

// Build one block of earnings; a missing figure counts as 0.
function buildEarningsBlock(raw) {
  const source = isObject(raw) ? raw : {};
  return {
    sessions: toNumber(source.sessions),
    courses: toNumber(source.courses),
    videos: toNumber(source.videos),
    classes: toNumber(source.classes),
    total: toNumber(source.total),
  };
}

// Build the plain dashboard of the coach from the backend answer; it never throws for missing or wrongly typed parts.
export function buildCoachDashboard(raw) {
  const source = isObject(raw) ? raw : {};
  const earnings = isObject(source.earnings) ? source.earnings : {};
  return {
    profile: buildCoachProfile(source.profile),
    sessions: (Array.isArray(source.next_sessions) ? source.next_sessions : []).map(buildTrainerSession),
    classesToday: (Array.isArray(source.classes_today) ? source.classes_today : []).map(buildCoachClass),
    recentStudents: (Array.isArray(source.recent_students) ? source.recent_students : []).map(buildRecentStudent),
    earnings: {
      last30: buildEarningsBlock(earnings.last_30_days),
      allTime: buildEarningsBlock(earnings.all_time),
    },
  };
}
