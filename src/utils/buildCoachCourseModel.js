// Import the number readers and the helpers that the model shares with the admin course screens.
import { toNumber } from './buildDashboardModel';
import { parseDecimal, parseWhole } from './parseFormNumber';
import { humanizeCode } from './humanizeCode';
import { toPriceText } from './buildAdminClassModel';
import { buildCourseLessons, createLessonRow, parseLessons, toModules } from './buildAdminCourseModel';
import { adminCoursesText } from '../data/admin/adminCourses';
import { coachCoursesText } from '../data/coach/courses';

// Names of the backend fields that belong to the form fields, so the messages of the backend show under the right control.
export const COACH_COURSE_FIELD_KEYS = {
  title: 'title',
  subtitle: 'subtitle',
  description: 'description',
  category: 'category',
  level: 'level',
  durationWeeks: 'duration_weeks',
  daysPerWeek: 'days_per_week',
  minutesPerSession: 'estimated_minutes_per_session',
  price: 'price',
  lessons: 'modules',
  cover: 'image',
};

// Options of the level select: the course for every level (no level) first, then the levels of the backend.
export const COACH_COURSE_LEVELS = [{ value: '', label: coachCoursesText.allLevelsLabel }, ...adminCoursesText.levels];

// The tabs of the course list. "statuses" lists the course statuses that a tab shows; null means every course, including a course whose status is unknown.
// "status" is the value sent to the backend for the tab; an empty value sends no status filter.
export const COACH_COURSE_TABS = [
  { id: 'all', statuses: null, status: '' },
  { id: 'drafts', statuses: ['draft'], status: 'draft' },
  { id: 'review', statuses: ['pending'], status: 'pending' },
  { id: 'live', statuses: ['published'], status: 'published' },
  { id: 'archived', statuses: ['archived'], status: 'archived' },
];

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Build the lessons of a course with the id and the order of every lesson; items that are not objects are skipped.
function buildLessons(raw) {
  const list = (Array.isArray(raw?.modules) ? raw.modules : []).filter(isObject);
  return buildCourseLessons({ modules: list }).map((lesson, index) => ({ ...lesson, id: list[index].id ?? null, order: toNumber(list[index].order, index + 1) }));
}

// Build the plain course of the screen from one backend course; it never throws for missing or wrongly typed fields.
// The cover address is kept only when it is an https address; the other fields of the backend, such as the Arabic texts and the trainer, are ignored.
export function buildCoachCourse(raw) {
  const source = isObject(raw) ? raw : {};
  const level = toText(source.level);
  const cover = toText(source.cover_image_url);
  const lessons = buildLessons(source);
  return {
    id: source.id ?? null,
    title: toText(source.title),
    subtitle: toText(source.subtitle),
    description: toText(source.description),
    category: toText(source.category),
    level,
    levelLabel: toText(source.level_label) || (level ? humanizeCode(level) : coachCoursesText.allLevelsLabel),
    coverUrl: /^https:\/\//i.test(cover) ? cover : '',
    durationWeeks: toNumber(source.duration_weeks, null),
    daysPerWeek: toNumber(source.days_per_week, null),
    minutesPerSession: toNumber(source.estimated_minutes_per_session, null),
    price: toNumber(source.price),
    status: toText(source.status).toLowerCase(),
    statusLabel: toText(source.status_label),
    rating: toNumber(source.rating),
    reviews: toNumber(source.total_reviews),
    enrolled: toNumber(source.total_enrolled),
    lessonCount: Array.isArray(source.modules) ? lessons.length : toNumber(source.module_count),
    reviewNote: toText(source.review_note),
    // Message of the backend after a save, and the fields whose new value waits for the approval of the gym.
    detail: toText(source.detail),
    pendingFields: isObject(source.pending_change) ? Object.keys(source.pending_change) : [],
    lessons,
  };
}

// Build the list answer into { courses, categories }; the categories are texts only, without empty entries and without duplicates.
export function buildCoachCourses(raw) {
  const source = isObject(raw) ? raw : {};
  const courses = (Array.isArray(source.courses) ? source.courses : []).filter(isObject).map(buildCoachCourse);
  const categories = [...new Set((Array.isArray(source.categories) ? source.categories : []).map(toText).filter(Boolean))];
  return { courses, categories };
}

// Tell whether a course belongs to a tab.
export function matchesCourseTab(course, tabId) {
  const tab = COACH_COURSE_TABS.find((item) => item.id === tabId);
  return Boolean(tab) && (tab.statuses === null || tab.statuses.includes(course.status));
}

// Count the courses of every tab; the result maps the id of a tab to its number.
export function countCoursesByTab(courses) {
  const list = Array.isArray(courses) ? courses : [];
  return Object.fromEntries(COACH_COURSE_TABS.map((tab) => [tab.id, list.filter((course) => matchesCourseTab(course, tab.id)).length]));
}

// Turn a course into the text draft that fills the form fields; without a course the draft is empty and starts on the beginner level, and a course without a level keeps the all-levels option.
export function buildCoachCourseDraft(course) {
  if (!course) return { title: '', subtitle: '', description: '', category: '', level: 'beginner', durationWeeks: '', daysPerWeek: '', minutesPerSession: '', price: '', lessons: [] };
  const text = (value) => (value === null || value === undefined ? '' : String(value));
  return {
    title: course.title,
    subtitle: course.subtitle,
    description: course.description,
    category: course.category,
    level: course.level,
    durationWeeks: text(course.durationWeeks),
    daysPerWeek: text(course.daysPerWeek),
    minutesPerSession: text(course.minutesPerSession),
    price: text(course.price),
    lessons: course.lessons.map((lesson) => createLessonRow(lesson)),
  };
}

// Check the draft of the course form; "categories" lists the options of the category select.
// The result is { error } or { values } with numbers as numbers; "error.lessonRows" maps the index of a lesson row to its field messages.
export function parseCoachCourseDraft(draft, { categories = [] } = {}) {
  const { limits, errors: adminErrors } = adminCoursesText.form;
  const { errors: texts } = coachCoursesText.form;
  const errors = {};
  const title = draft.title.trim();
  const subtitle = draft.subtitle.trim();
  const description = draft.description.trim();
  const category = draft.category.trim();

  if (!title) errors.title = texts.titleRequired;
  else if (title.length > limits.title) errors.title = adminErrors.titleLong;
  if (subtitle.length > limits.subtitle) errors.subtitle = adminErrors.subtitleLong;
  if (!description) errors.description = texts.descriptionRequired;
  else if (description.length > limits.description) errors.description = adminErrors.descriptionLong;
  if (!category || (categories.length > 0 && !categories.includes(category))) errors.category = texts.categoryRequired;
  else if (category.length > limits.category) errors.category = adminErrors.categoryLong;
  if (!COACH_COURSE_LEVELS.some((level) => level.value === draft.level)) errors.level = adminErrors.levelInvalid;

  // The price is required; zero means free.
  const price = parseDecimal(draft.price);
  if (price === null || price > limits.maxPrice) errors.price = adminErrors.priceInvalid;

  // The weeks are an optional whole number within their limits.
  let durationWeeks = null;
  if (draft.durationWeeks.trim() !== '') {
    durationWeeks = parseWhole(draft.durationWeeks);
    if (durationWeeks === null || durationWeeks < 1 || durationWeeks > limits.maxWeeks) errors.durationWeeks = adminErrors.weeksInvalid;
  }

  // The days per week and the minutes per session are optional whole numbers within their limits.
  let daysPerWeek = null;
  if (draft.daysPerWeek.trim() !== '') {
    daysPerWeek = parseWhole(draft.daysPerWeek);
    if (daysPerWeek === null || daysPerWeek < 1 || daysPerWeek > limits.maxDays) errors.daysPerWeek = adminErrors.daysInvalid;
  }
  let minutesPerSession = null;
  if (draft.minutesPerSession.trim() !== '') {
    minutesPerSession = parseWhole(draft.minutesPerSession);
    if (minutesPerSession === null || minutesPerSession < 1 || minutesPerSession > limits.maxLessonMinutes) errors.minutesPerSession = adminErrors.lessonMinutesInvalid;
  }

  // The lessons have their own checks per row, including their links, and a limit of rows.
  const { lessons, rowErrors } = parseLessons(draft.lessons, { checkPdf: true });
  if (Object.keys(rowErrors).length) errors.lessonRows = rowErrors;
  if (draft.lessons.length > limits.maxLessons) errors.lessons = adminErrors.lessonsMany;

  if (Object.keys(errors).length) return { error: errors };
  return { values: { title, subtitle, description, category, level: draft.level, durationWeeks, daysPerWeek, minutesPerSession, price, lessons } };
}

// Build the backend body of a new course from validated values; the price is sent as decimal text and the empty optional values are left out.
export function buildCoachCourseBody(values) {
  const body = { title: values.title, description: values.description, category: values.category, level: values.level, price: toPriceText(values.price) };
  if (values.subtitle) body.subtitle = values.subtitle;
  if (values.durationWeeks !== null) body.duration_weeks = values.durationWeeks;
  if (values.daysPerWeek !== null) body.days_per_week = values.daysPerWeek;
  if (values.minutesPerSession !== null) body.estimated_minutes_per_session = values.minutesPerSession;
  if (values.lessons.length) body.modules = toModules(values.lessons);
  return body;
}

// Build the body of an edit: only the fields that differ from the original course; the lessons are sent as one complete list only when they changed.
export function buildCoachCourseChanges(values, original) {
  const changes = {};
  if (values.title !== original.title) changes.title = values.title;
  if (values.subtitle !== original.subtitle) changes.subtitle = values.subtitle;
  if (values.description !== original.description) changes.description = values.description;
  if (values.category !== original.category) changes.category = values.category;
  if (values.level !== original.level) changes.level = values.level;
  if (values.price !== original.price) changes.price = toPriceText(values.price);
  if (values.durationWeeks !== null && values.durationWeeks !== original.durationWeeks) changes.duration_weeks = values.durationWeeks;
  if (values.daysPerWeek !== null && values.daysPerWeek !== original.daysPerWeek) changes.days_per_week = values.daysPerWeek;
  if (values.minutesPerSession !== null && values.minutesPerSession !== original.minutesPerSession) changes.estimated_minutes_per_session = values.minutesPerSession;
  const modules = toModules(values.lessons);
  if (JSON.stringify(modules) !== JSON.stringify(toModules(original.lessons))) changes.modules = modules;
  return changes;
}

// Describe the outcome of a save made by the course editor as the notice that the next screen shows.
// "result" is the answer of the editor hook and "savedMessage" is the sentence for a plain save; a refused send or a refused cover is shown as an error, and a sent course says so first.
export function describeCoachCourseSave(result, savedMessage) {
  const { messages } = coachCoursesText;
  if (result.submitError) return { status: 'error', message: messages.submitFailed(result.submitError) };
  if (result.submitted) return result.coverError ? { status: 'error', message: `${messages.submitted} ${result.coverError}` } : { status: 'success', message: messages.submitted };
  if (result.coverError) return { status: 'error', message: result.coverError };
  return { status: 'success', message: result.course?.detail || savedMessage };
}
