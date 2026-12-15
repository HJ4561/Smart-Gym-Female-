// Import the shared number converter and the texts of the player.
import { toNumber } from "./buildDashboardModel";
import { playerText } from "../data/member/player";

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

// Keep a picture address only when it is a web address; anything else becomes an empty text.
function toImageUrl(value) {
  const text = toText(value);
  return /^https?:\/\//i.test(text) ? text : "";
}

// Keep a video or document address only when it is a secure web address; anything else becomes an empty text.
function toSecureUrl(value) {
  const text = toText(value);
  return /^https:\/\//i.test(text) ? text : "";
}

// Limit a number to the range of a percentage.
const toPercent = (value) => Math.min(100, Math.max(0, toNumber(value)));

// Capitalise the first letter of a text.
const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// Build the small label of a lesson: the week and the day, the week alone, or the category of the course.
function buildPattern(week, day, category) {
  if (week > 0 && day > 0) return playerText.model.weekDayPattern(week, day);
  if (week > 0) return playerText.model.weekPattern(week);
  return category;
}

// Convert one module of the backend into a lesson of the player.
function buildLesson(raw, category) {
  const order = toNumber(raw.order);
  const week = toNumber(raw.week_number);
  const day = toNumber(raw.day_number);
  return {
    id: raw.id,
    order,
    title: toText(raw.title) || playerText.model.lessonTitle(order),
    pattern: buildPattern(week, day, category),
    week,
    day,
    description: toText(raw.description),
    durationSeconds: Math.max(0, toNumber(raw.duration_minutes)) * 60,
    videoUrl: toSecureUrl(raw.video_url),
    pdfUrl: toSecureUrl(raw.pdf_url),
    completed: raw.is_completed === true,
    lockedUntilPrev: raw.is_locked_until_prev === true,
    current: raw.is_current === true,
  };
}

// Convert the answer of the player endpoint into the model of the page; null when the course or its modules are missing.
export function buildPlayer(raw) {
  if (
    !isPlainObject(raw) ||
    !isPlainObject(raw.course) ||
    !hasId(raw.course.id)
  )
    return null;
  const modules = Array.isArray(raw.modules)
    ? raw.modules.filter((item) => isPlainObject(item) && hasId(item.id))
    : [];
  if (modules.length === 0) return null;

  const rawCourse = raw.course;
  const trainer = isPlainObject(raw.trainer) ? raw.trainer : {};
  const level = toText(rawCourse.level).toLowerCase();
  const category = toText(rawCourse.category);
  const rawEnrollment = isPlainObject(raw.enrollment) ? raw.enrollment : {};

  const lessons = modules
    .map((item) => buildLesson(item, category))
    .sort((a, b) => a.order - b.order);

  return {
    course: {
      id: rawCourse.id,
      title: toText(rawCourse.title) || playerText.model.courseTitle,
      subtitle: toText(rawCourse.subtitle),
      category,
      level,
      levelLabel: level ? capitalise(level) : "",
      coachName: toText(trainer.user?.full_name),
      coachRole: toText(trainer.title),
      coachImage: toImageUrl(trainer.photo_url),
      lessonsPerWeek: Math.max(1, toNumber(rawCourse.days_per_week)),
      durationWeeks: Math.max(0, toNumber(rawCourse.duration_weeks)),
      poster: toImageUrl(rawCourse.cover_image_url),
      coachBio: toText(trainer.bio),
      coachCredentials: toText(trainer.credentials),
      coachYears: Math.max(0, toNumber(trainer.years_experience)),
      coachVerified: trainer.is_verified === true,
    },
    enrollment: {
      id: hasId(rawEnrollment.id) ? rawEnrollment.id : null,
      status: toText(rawEnrollment.status).toLowerCase(),
      progressPercent: toPercent(rawEnrollment.progress_percent),
      completedCount: toNumber(rawEnrollment.completed_count),
      totalModules: toNumber(rawEnrollment.total_modules),
    },
    lessons,
  };
}

// Choose the enrollment the player opens when no course is named: the first active one that is not finished, else the first one, else null.
export function pickEnrollmentForPlayer(enrollments) {
  if (!Array.isArray(enrollments) || enrollments.length === 0) return null;
  return (
    enrollments.find(
      (item) => item.status === "active" && item.progress < 100,
    ) ?? enrollments[0]
  );
}

// Convert the enrollments of the member into the cards of the course switcher; entries without a course are skipped.
export function buildPlayerCourses(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(
      (item) =>
        isPlainObject(item) &&
        isPlainObject(item.course) &&
        hasId(item.course.id),
    )
    .map((item) => {
      const percent = toPercent(item.progress_percent);
      const status = toText(item.status).toLowerCase();
      return {
        id: item.course.id,
        title: toText(item.course.title) || playerText.model.courseTitle,
        percent,
        completed:
          status === "completed" ||
          toText(item.completed_at) !== "" ||
          percent >= 100,
      };
    });
}

// Count the weeks of a course: the distinct week numbers of its lessons, or the lessons divided by the lessons per week when the lessons carry no week.
export function countWeeks(lessons, lessonsPerWeek) {
  if (!Array.isArray(lessons) || lessons.length === 0) return 0;
  const weeks = new Set(
    lessons.map((lesson) => lesson.week).filter((week) => week > 0),
  );
  return weeks.size > 0
    ? weeks.size
    : Math.ceil(lessons.length / Math.max(1, lessonsPerWeek));
}

// Group the lessons of the list by their week, in the order they come; lessons without a week form one group with a null week.
// Every group reports whether it is completed (all lessons finished), active (it holds the lesson in the player or some finished lessons) or upcoming.
export function groupLessonsByWeek(items) {
  const groups = [];
  (Array.isArray(items) ? items : []).forEach((lesson) => {
    const week = lesson.week > 0 ? lesson.week : null;
    const last = groups[groups.length - 1];
    if (last && last.week === week) last.lessons.push(lesson);
    else groups.push({ week, lessons: [lesson] });
  });
  return groups.map((group) => {
    const finished = group.lessons.filter((lesson) => lesson.completed).length;
    const playing = group.lessons.some((lesson) => lesson.state === "playing");
    const state =
      finished === group.lessons.length
        ? "completed"
        : playing || finished > 0
          ? "active"
          : "upcoming";
    return { ...group, finished, state };
  });
}

// Classify a lesson video address: "none" for no address, "file" for a direct video file the page can play, "link" for anything else such as a streaming page.
export function getVideoKind(url) {
  const text = toText(url);
  if (!text) return "none";
  // Only the path counts, so a query string or a fragment does not hide the file extension.
  const path = text.split(/[?#]/)[0];
  return /\.(mp4|webm|ogg|mov)$/i.test(path) ? "file" : "link";
}
