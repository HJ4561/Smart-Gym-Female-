// Import the number readers and the helpers that the model shares with the other screens.
import { toNumber } from './buildDashboardModel';
import { parseDecimal, parseWhole } from './parseFormNumber';
import { humanizeCode } from './humanizeCode';
import { adminCoursesText } from '../data/admin/adminCourses';

// Names of the backend fields that belong to the form fields, so the messages of the backend show under the right control.
export const COURSE_FIELD_KEYS = {
  title: 'title',
  subtitle: 'subtitle',
  description: 'description',
  category: 'category',
  trainerId: 'trainer_id',
  level: 'level',
  price: 'price',
  status: 'status',
  durationWeeks: 'duration_weeks',
  daysPerWeek: 'days_per_week',
  lessons: 'modules',
  cover: 'image',
};

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Keep the video link and the PDF link of a lesson only when they are not empty, so a lesson without links has exactly the same shape as before.
const optionalLinks = (videoUrl, pdfUrl) => ({ ...(videoUrl ? { videoUrl } : {}), ...(pdfUrl ? { pdfUrl } : {}) });

// Build the lessons of a course from the answer of the backend; the list is read from "modules", else from "lessons".
// A missing or wrongly typed list gives an empty list and an item that is not an object is skipped.
export function buildCourseLessons(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const list = Array.isArray(source.modules) ? source.modules : Array.isArray(source.lessons) ? source.lessons : [];
  return list
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      title: toText(item.title),
      description: toText(item.description),
      weekNumber: toNumber(item.week_number, null),
      dayNumber: toNumber(item.day_number, null),
      durationMinutes: toNumber(item.duration_minutes, null),
      ...optionalLinks(toText(item.video_url), toText(item.pdf_url)),
    }));
}

// Build the plain course of the screen from one backend course; it never throws for missing or wrongly typed fields.
export function buildAdminCourse(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const level = toText(source.level);
  return {
    id: source.id ?? null,
    title: toText(source.title),
    subtitle: toText(source.subtitle),
    description: toText(source.description),
    category: toText(source.category),
    level,
    levelLabel: toText(source.level_label) || humanizeCode(level),
    trainerId: source.trainer_id ?? null,
    trainerName: toText(source.trainer_name),
    coverImageUrl: toText(source.cover_image_url),
    price: toNumber(source.price, null),
    status: toText(source.status).toLowerCase(),
    featured: source.is_featured === true,
    durationWeeks: toNumber(source.duration_weeks, null),
    daysPerWeek: toNumber(source.days_per_week, null),
    // The list endpoint reports "total_enrolled"; the detail endpoint may report "enrollments".
    enrollments: toNumber(source.total_enrolled ?? source.enrollments, null),
    // The list endpoint reports "module_count" without the modules; the detail endpoint lists the modules.
    lessonCount: Array.isArray(source.modules) ? source.modules.length : toNumber(source.module_count, null),
    lessons: buildCourseLessons(source),
  };
}

// Build the figures of the statistic tiles from the answer of the statistics endpoint.
export function buildCourseStats(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  return {
    total: toNumber(source.total),
    published: toNumber(source.published),
    draft: toNumber(source.draft),
    archived: toNumber(source.archived),
    featured: toNumber(source.featured),
    enrollments: toNumber(source.enrollments),
    revenue: toNumber(source.course_revenue),
  };
}

// Tell whether a course (or the values of the form) may be published: it needs a description and at least one lesson.
export function canPublish(course) {
  return Boolean(course && typeof course.description === 'string' && course.description.trim() && Array.isArray(course.lessons) && course.lessons.length > 0);
}

// Counter that gives every row of the lesson editor a key that stays the same while rows are added and removed.
let rowCounter = 0;
// Create an empty lesson row of the editor.
export function createLessonRow(lesson = {}) {
  rowCounter += 1;
  const text = (value) => (value === null || value === undefined ? '' : String(value));
  return {
    key: `lesson-row-${rowCounter}`,
    title: lesson.title ?? '',
    description: lesson.description ?? '',
    weekNumber: text(lesson.weekNumber),
    dayNumber: text(lesson.dayNumber),
    durationMinutes: text(lesson.durationMinutes),
    videoUrl: lesson.videoUrl ?? '',
    pdfUrl: lesson.pdfUrl ?? '',
  };
}

// Turn a course into the text draft that fills the form fields; without a course the draft is empty and starts as a draft course.
export function buildCourseDraft(course) {
  if (!course) {
    return { title: '', subtitle: '', description: '', category: '', trainerId: '', level: 'beginner', price: '', status: 'draft', durationWeeks: '', daysPerWeek: '', featured: false, lessons: [] };
  }
  const text = (value) => (value === null || value === undefined ? '' : String(value));
  return {
    title: course.title,
    subtitle: course.subtitle,
    description: course.description,
    category: course.category,
    trainerId: text(course.trainerId),
    level: course.level || 'beginner',
    price: text(course.price),
    status: course.status || 'draft',
    durationWeeks: text(course.durationWeeks),
    daysPerWeek: text(course.daysPerWeek),
    featured: course.featured,
    lessons: course.lessons.map((lesson) => createLessonRow(lesson)),
  };
}

// Pattern of a link that is accepted: https, then at least one character that is not a space.
const HTTPS_PATTERN = /^https:\/\/\S+$/i;

// Check the draft of the lesson rows; the result holds the lessons as numbers and the messages of every broken row.
// The video link of a row is optional; when it is typed it must be an https link of at most the allowed length.
// With "checkPdf" the PDF link of a row follows the same rule; without it the PDF link is passed on as it is.
export function parseLessons(rows, { checkPdf = false } = {}) {
  const { limits, errors: texts } = adminCoursesText.form;
  const lessons = [];
  const rowErrors = {};
  rows.forEach((row, index) => {
    const problems = {};
    const title = row.title.trim();
    const description = row.description.trim();
    if (!title) problems.title = texts.lessonTitleRequired;
    else if (title.length > limits.lessonTitle) problems.title = texts.lessonTitleLong;
    if (description.length > limits.lessonDescription) problems.description = texts.lessonDescriptionLong;
    const weekNumber = parseWhole(row.weekNumber);
    if (weekNumber === null || weekNumber < 1 || weekNumber > limits.maxWeeks) problems.weekNumber = texts.lessonWeekInvalid;
    const dayNumber = parseWhole(row.dayNumber);
    if (dayNumber === null || dayNumber < 1 || dayNumber > limits.maxDays) problems.dayNumber = texts.lessonDayInvalid;
    const durationMinutes = parseWhole(row.durationMinutes);
    if (durationMinutes === null || durationMinutes < 1 || durationMinutes > limits.maxLessonMinutes) problems.durationMinutes = texts.lessonMinutesInvalid;
    const videoUrl = String(row.videoUrl ?? '').trim();
    if (videoUrl && !HTTPS_PATTERN.test(videoUrl)) problems.videoUrl = texts.lessonVideoInvalid;
    else if (videoUrl.length > limits.lessonVideoUrl) problems.videoUrl = texts.lessonVideoLong;
    const pdfUrl = String(row.pdfUrl ?? '').trim();
    if (checkPdf && pdfUrl && !HTTPS_PATTERN.test(pdfUrl)) problems.pdfUrl = texts.lessonPdfInvalid;
    else if (checkPdf && pdfUrl.length > limits.lessonPdfUrl) problems.pdfUrl = texts.lessonPdfLong;
    if (Object.keys(problems).length) rowErrors[index] = problems;
    lessons.push({ title, description, weekNumber, dayNumber, durationMinutes, ...optionalLinks(videoUrl, pdfUrl) });
  });
  return { lessons, rowErrors };
}

// Check the draft of the course form; "trainers" lists the trainers of the select.
// The result is { error } or { values } with numbers as numbers; "error.lessonRows" maps the index of a lesson row to its field messages.
export function parseCourseDraft(draft, { trainers = [] } = {}) {
  const { limits, errors: texts } = adminCoursesText.form;
  const errors = {};
  const title = draft.title.trim();
  const subtitle = draft.subtitle.trim();
  const description = draft.description.trim();
  const category = draft.category.trim();

  if (!title) errors.title = texts.titleRequired;
  else if (title.length > limits.title) errors.title = texts.titleLong;
  if (subtitle.length > limits.subtitle) errors.subtitle = texts.subtitleLong;
  if (description.length > limits.description) errors.description = texts.descriptionLong;
  if (category.length > limits.category) errors.category = texts.categoryLong;

  // The trainer must be chosen from the list.
  const trainerId = trainers.find((trainer) => String(trainer.id) === String(draft.trainerId))?.id;
  if (trainerId === undefined) errors.trainerId = texts.trainerRequired;

  if (!adminCoursesText.levels.some((level) => level.value === draft.level)) errors.level = texts.levelInvalid;
  if (![...adminCoursesText.statusOptions, adminCoursesText.reviewStatusOption].some((option) => option.value === draft.status)) errors.status = texts.statusInvalid;

  // The price is required; zero means free.
  const price = parseDecimal(draft.price);
  if (price === null || price > limits.maxPrice) errors.price = texts.priceInvalid;

  // The weeks and the days per week are optional whole numbers within their limits.
  let durationWeeks = null;
  if (draft.durationWeeks.trim() !== '') {
    durationWeeks = parseWhole(draft.durationWeeks);
    if (durationWeeks === null || durationWeeks < 1 || durationWeeks > limits.maxWeeks) errors.durationWeeks = texts.weeksInvalid;
  }
  let daysPerWeek = null;
  if (draft.daysPerWeek.trim() !== '') {
    daysPerWeek = parseWhole(draft.daysPerWeek);
    if (daysPerWeek === null || daysPerWeek < 1 || daysPerWeek > limits.maxDays) errors.daysPerWeek = texts.daysInvalid;
  }

  // The lessons have their own checks per row and a limit of rows.
  const { lessons, rowErrors } = parseLessons(draft.lessons);
  if (Object.keys(rowErrors).length) errors.lessonRows = rowErrors;
  if (draft.lessons.length > limits.maxLessons) errors.lessons = texts.lessonsMany;

  // A course can only be published with a description and at least one lesson.
  if (draft.status === 'published' && !canPublish({ description, lessons })) errors.status = texts.publishNeeds;

  if (Object.keys(errors).length) return { error: errors };
  return { values: { title, subtitle, description, category, trainerId, level: draft.level, price, status: draft.status, durationWeeks, daysPerWeek, featured: Boolean(draft.featured), lessons } };
}

// Turn the lessons of a form or a course into the list that the backend expects; the links are sent only when they are not empty.
export const toModules = (lessons) =>
  lessons.map((lesson) => ({
    title: lesson.title,
    description: lesson.description,
    week_number: lesson.weekNumber,
    day_number: lesson.dayNumber,
    duration_minutes: lesson.durationMinutes,
    ...(lesson.videoUrl ? { video_url: lesson.videoUrl } : {}),
    ...(lesson.pdfUrl ? { pdf_url: lesson.pdfUrl } : {}),
  }));

// Build the backend body of a course from validated values.
// Without an original course the body of a new course is built (empty optional values are left out);
// with one, only the fields that changed are included, and the lessons are sent as one complete list only when they changed.
export function buildCourseBody(values, original) {
  if (!original) {
    const body = { title: values.title, trainer_id: values.trainerId, level: values.level, price: values.price, status: values.status };
    if (values.subtitle) body.subtitle = values.subtitle;
    if (values.description) body.description = values.description;
    if (values.category) body.category = values.category;
    if (values.durationWeeks !== null) body.duration_weeks = values.durationWeeks;
    if (values.daysPerWeek !== null) body.days_per_week = values.daysPerWeek;
    if (values.lessons.length) body.modules = toModules(values.lessons);
    return body;
  }
  const changes = {};
  if (values.title !== original.title) changes.title = values.title;
  if (values.subtitle !== original.subtitle) changes.subtitle = values.subtitle;
  if (values.description !== original.description) changes.description = values.description;
  if (values.category !== original.category) changes.category = values.category;
  if (String(values.trainerId) !== String(original.trainerId)) changes.trainer_id = values.trainerId;
  if (values.level !== original.level) changes.level = values.level;
  if (values.price !== original.price) changes.price = values.price;
  if (values.status !== original.status) changes.status = values.status;
  if (values.durationWeeks !== null && values.durationWeeks !== original.durationWeeks) changes.duration_weeks = values.durationWeeks;
  if (values.daysPerWeek !== null && values.daysPerWeek !== original.daysPerWeek) changes.days_per_week = values.daysPerWeek;
  if (values.featured !== original.featured) changes.is_featured = values.featured;
  const modules = toModules(values.lessons);
  if (JSON.stringify(modules) !== JSON.stringify(toModules(original.lessons))) changes.modules = modules;
  return changes;
}
