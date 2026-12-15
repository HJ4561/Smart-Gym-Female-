// Import the shared number converter and the texts of the course pages.
import { toNumber } from './buildDashboardModel';
import { coursesText } from '../data/member/courses';

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
function toText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Tell whether a value can serve as an identifier: numbers and non-empty texts.
function hasId(value) {
  return (typeof value === 'number' && Number.isFinite(value)) || (typeof value === 'string' && value.trim() !== '');
}

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Keep a picture address only when it is a web address; anything else becomes an empty text.
function toImageUrl(value) {
  const text = toText(value);
  return /^https?:\/\//i.test(text) ? text : '';
}

// Limit a number to the range of a percentage.
const toPercent = (value) => Math.min(100, Math.max(0, toNumber(value)));

// Capitalise the first letter of a text.
const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// Convert one course of the backend list into the model of the course cards; null when the course has no identifier or no title.
export function buildCourse(raw) {
  if (!isPlainObject(raw) || !hasId(raw.id)) return null;
  const title = toText(raw.title);
  if (!title) return null;

  const level = toText(raw.level).toLowerCase();
  const price = toNumber(raw.price);
  const free = price === 0;

  return {
    id: raw.id,
    title,
    subtitle: toText(raw.subtitle),
    category: toText(raw.category),
    level,
    levelLabel: level ? capitalise(level) : coursesText.allLevelsLabel,
    // Zero weeks means that the course is ongoing and has no end.
    weeks: toNumber(raw.duration_weeks),
    sessionsPerWeek: toNumber(raw.days_per_week),
    minutes: toNumber(raw.estimated_minutes_per_session),
    price,
    free,
    // A paid course is included when the plan of the member covers it.
    included: !free && raw.free_for_me === true,
    featured: raw.featured === true,
    image: toImageUrl(raw.cover_image_url),
  };
}

// Convert the course list of the backend; courses that cannot be read are dropped and anything that is not a list gives an empty list.
export function buildCourses(list) {
  return Array.isArray(list) ? list.map(buildCourse).filter(Boolean) : [];
}

// Convert the enrollment list of the backend into the model used to mark enrolled courses.
export function buildEnrollments(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => isPlainObject(item) && hasId(item.id) && isPlainObject(item.course) && hasId(item.course.id))
    .map((item) => {
      const status = toText(item.status).toLowerCase();
      return {
        id: item.id,
        courseId: item.course.id,
        status,
        progress: toPercent(item.progress_percent),
        completed: status === 'completed' || toText(item.completed_at) !== '',
      };
    });
}

// Build the category chips: the "all" chip followed by one chip per distinct category, sorted by name.
export function buildCategoryChips(courses) {
  const names = [...new Set((Array.isArray(courses) ? courses : []).map((course) => course?.category).filter((name) => typeof name === 'string' && name !== ''))];
  names.sort((a, b) => a.localeCompare(b));
  return [{ id: 'all', label: coursesText.allCategories }, ...names.map((name) => ({ id: name, label: name }))];
}
