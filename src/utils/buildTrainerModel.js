// Import the shared number converter and the clock helper.
import { toNumber } from "./buildDashboardModel";
import { formatGymClock } from "./formatSessionTime";

// Name used when the backend sends a coach without a readable name.
const FALLBACK_NAME = "Coach";
// Length of a coaching session in minutes when the slot answer does not name one.
const DEFAULT_SESSION_MINUTES = 60;
// Names of the weekdays; the backend counts Monday as 0.
const WEEKDAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// Statuses of a session that is still going to happen.
const UPCOMING_STATUSES = ["pending_payment", "scheduled"];
// Number of past sessions kept in the history list.
const HISTORY_LIMIT = 5;

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
function toText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Tell whether a value can serve as an identifier: numbers and non-empty texts.
function hasId(value) {
  return (
    (typeof value === "number" && Number.isFinite(value)) ||
    (typeof value === "string" && value.trim() !== "")
  );
}

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Read a date-time text as milliseconds; NaN when it cannot be read.
function toTime(value) {
  return typeof value === "string" && value.trim() !== ""
    ? new Date(value).getTime()
    : NaN;
}

// Keep a picture address only when it is a web address; anything else becomes an empty text.
function toImageUrl(value) {
  const text = toText(value);
  return /^https?:\/\//i.test(text) ? text : "";
}

// Convert the courses of a coach into a list of cards; anything else gives an empty list.
function buildCoachCourses(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(
      (item) =>
        isPlainObject(item) && hasId(item.id) && toText(item.title) !== "",
    )
    .map((item) => ({
      id: item.id,
      title: toText(item.title),
      subtitle: toText(item.subtitle),
      category: toText(item.category),
      image: toImageUrl(item.cover_image_url),
      weeks: toNumber(item.duration_weeks),
      price: toNumber(item.price),
    }));
}

// Convert the weekly availability of a coach into the sorted weekday numbers (Monday is 0) on which the coach works; inactive and unreadable entries are skipped.
function buildWeekdays(list) {
  if (!Array.isArray(list)) return [];
  const days = list
    .filter(
      (item) =>
        isPlainObject(item) &&
        item.is_active !== false &&
        Number.isInteger(item.day_of_week) &&
        item.day_of_week >= 0 &&
        item.day_of_week <= 6,
    )
    .map((item) => item.day_of_week);
  return [...new Set(days)].sort((a, b) => a - b);
}

// Convert the reviews of a coach into a list of { id, memberName, rating, comment, createdAt }, newest first; unreadable entries are skipped.
function buildCoachReviews(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => isPlainObject(item) && hasId(item.id))
    .map((item) => ({
      id: item.id,
      memberName: toText(item.member_name),
      rating: toNumber(item.rating),
      comment: toText(item.comment),
      createdAt: toText(item.created_at),
    }))
    .sort((a, b) => toTime(b.createdAt) - toTime(a.createdAt));
}

// Convert one coach of the backend into the model of the cards and the profile page; null when the coach has no identifier.
export function buildTrainer(raw) {
  if (!isPlainObject(raw) || !hasId(raw.id)) return null;
  return {
    id: raw.id,
    name: toText(raw.user?.full_name) || FALLBACK_NAME,
    title: toText(raw.title),
    credentials: toText(raw.credentials),
    bio: toText(raw.bio),
    photo: toImageUrl(raw.photo_url),
    verified: raw.is_verified === true,
    accepting: raw.is_accepting_clients === true,
    specialties: Array.isArray(raw.specialties)
      ? raw.specialties.map(toText).filter(Boolean)
      : [],
    rating: toNumber(raw.rating),
    reviews: toNumber(raw.total_reviews),
    students: toNumber(raw.total_students),
    years: toNumber(raw.years_experience),
    rate: toNumber(raw.hourly_rate),
    weekdays: buildWeekdays(raw.availability),
    courses: buildCoachCourses(raw.courses),
    reviewList: buildCoachReviews(raw.reviews),
  };
}

// Convert the coach list of the backend; unreadable coaches are dropped and the rest is sorted by name.
export function buildTrainers(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map(buildTrainer)
    .filter(Boolean)
    .sort((a, b) => a.name.localeCompare(b.name));
}

// Convert the answer of the slot endpoint into the model of the booking panel; safe for missing data.
export function buildSlots(raw) {
  const source = isPlainObject(raw) ? raw : {};
  const slots = Array.isArray(source.slots)
    ? source.slots
        .filter(
          (item) => isPlainObject(item) && Number.isFinite(toTime(item.start)),
        )
        .map((item) => ({
          start: item.start,
          label: toText(item.label) || formatGymClock(item.start),
        }))
    : [];
  return {
    date: toText(source.date),
    price: toNumber(source.price),
    minutes: toNumber(source.duration_minutes) || DEFAULT_SESSION_MINUTES,
    accepting: source.accepting === true,
    weekdays: Array.isArray(source.available_weekdays)
      ? source.available_weekdays.filter(
          (day) => Number.isInteger(day) && day >= 0 && day <= 6,
        )
      : [],
    slots,
  };
}

// Convert one session of the backend; null when it has no identifier or no readable start time.
export function buildSession(raw) {
  if (
    !isPlainObject(raw) ||
    !hasId(raw.id) ||
    !Number.isFinite(toTime(raw.scheduled_at))
  )
    return null;
  return {
    id: raw.id,
    trainerId: isPlainObject(raw.trainer)
      ? (raw.trainer.id ?? null)
      : (raw.trainer ?? null),
    trainerName: toText(raw.trainer_name),
    trainerTitle: toText(raw.trainer_title),
    trainerPhoto: toImageUrl(raw.trainer_photo),
    scheduledAt: raw.scheduled_at,
    minutes: toNumber(raw.duration_minutes) || DEFAULT_SESSION_MINUTES,
    status: toText(raw.status).toLowerCase(),
    focusArea: toText(raw.focus_area),
    notes: toText(raw.notes),
    amount: toNumber(raw.amount_charged),
    createdAt: toText(raw.created_at),
    rescheduledFrom: toText(raw.rescheduled_from),
    changeNote: toText(raw.change_note),
  };
}

// Convert the session list of the backend and sort it by start time, earliest first.
export function buildSessions(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map(buildSession)
    .filter(Boolean)
    .sort((a, b) => toTime(a.scheduledAt) - toTime(b.scheduledAt));
}

// Split sessions into the ones that are still to come and the history of the others, newest first; the history is cut to the given length.
export function splitSessions(
  sessions,
  now = new Date(),
  historyLimit = HISTORY_LIMIT,
) {
  const nowMs = new Date(now).getTime();
  const upcoming = [];
  const others = [];
  (Array.isArray(sessions) ? sessions : []).forEach((session) => {
    if (
      UPCOMING_STATUSES.includes(session.status) &&
      toTime(session.scheduledAt) > nowMs
    )
      upcoming.push(session);
    else others.push(session);
  });
  const history = others
    .sort((a, b) => toTime(b.scheduledAt) - toTime(a.scheduledAt))
    .slice(0, historyLimit);
  return { upcoming, history };
}

// Turn weekday numbers (Monday is 0) into a short range text: runs of three or more days read "Mon–Wed", the others are listed such as "Mon, Wed".
export function weekdayRange(weekdays) {
  if (!Array.isArray(weekdays)) return "";
  const days = [
    ...new Set(weekdays.filter((day) => WEEKDAY_NAMES[day] !== undefined)),
  ].sort((a, b) => a - b);
  const parts = [];
  let start = 0;
  while (start < days.length) {
    let end = start;
    while (end + 1 < days.length && days[end + 1] === days[end] + 1) end += 1;
    if (end - start >= 2)
      parts.push(`${WEEKDAY_NAMES[days[start]]}–${WEEKDAY_NAMES[days[end]]}`);
    else
      for (let index = start; index <= end; index += 1)
        parts.push(WEEKDAY_NAMES[days[index]]);
    start = end + 1;
  }
  return parts.join(", ");
}

// Turn weekday numbers (Monday is 0) into a readable list such as "Mon, Wed, Fri".
export function weekdayNames(weekdays) {
  if (!Array.isArray(weekdays)) return "";
  return weekdays
    .filter((day) => WEEKDAY_NAMES[day] !== undefined)
    .map((day) => WEEKDAY_NAMES[day])
    .join(", ");
}
