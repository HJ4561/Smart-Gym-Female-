// Import the HTTP helper.
import { apiDelete, apiGet, apiPostJson } from "./httpClient";
// Import the model builders.
import { buildEnrollments } from "../utils/buildCourseModel";
import {
  buildPlayer,
  buildPlayerCourses,
  pickEnrollmentForPlayer,
} from "../utils/buildPlayerModel";
import { toNumber } from "../utils/buildDashboardModel";
import { buildCourseReviewState } from "../utils/buildCourseReviewState";

// Tell whether a course identifier is missing.
const isMissing = (value) =>
  value === undefined || value === null || value === "";

// Load the guided player of one course.
// Without a course identifier the first unfinished enrollment of the member is opened.
// The result carries a status: "ready" with the player, "empty" when there is nothing to open and "locked" when the member is not enrolled.
export async function getCoursePlayer({ courseId, signal } = {}) {
  let id = courseId;
  if (isMissing(id)) {
    const enrollments = buildEnrollments(
      await apiGet("/catalog/enrollments/", { signal }),
    );
    const picked = pickEnrollmentForPlayer(enrollments);
    if (!picked) return { status: "empty" };
    id = picked.courseId;
  }
  try {
    const answer = await apiGet(
      `/catalog/courses/${encodeURIComponent(id)}/player/`,
      { signal },
    );
    const player = buildPlayer(answer);
    return player ? { status: "ready", player } : { status: "empty" };
  } catch (error) {
    // The member is not enrolled (403) or the course does not exist (404).
    if (error?.status === 403 || error?.status === 404)
      return { status: "locked" };
    throw error;
  }
}

// Load the courses of the member for the course switcher of the player, each with its progress.
export async function getPlayerCourses({ signal } = {}) {
  const answer = await apiGet("/catalog/enrollments/", { signal });
  return buildPlayerCourses(answer);
}

// Mark one lesson of an enrollment as finished.
// The server answers with the new progress; it is returned as a percentage, or null when the answer does not carry one.
export async function completeModule(enrollmentId, moduleId, { signal } = {}) {
  const answer = await apiPostJson(
    `/catalog/enrollments/${encodeURIComponent(enrollmentId)}/modules/${encodeURIComponent(moduleId)}/complete/`,
    undefined,
    { signal },
  );
  const percent = toNumber(answer?.progress_percent, null);
  return {
    progressPercent:
      percent === null ? null : Math.min(100, Math.max(0, percent)),
  };
}

// Take back the completion of one lesson of an enrollment; the server answers with the enrollment and its new progress.
// The progress is returned as a percentage, or null when the answer does not carry one.
export async function undoModule(enrollmentId, moduleId, { signal } = {}) {
  const answer = await apiDelete(
    `/catalog/enrollments/${encodeURIComponent(enrollmentId)}/modules/${encodeURIComponent(moduleId)}/complete/`,
    { signal },
  );
  const percent = toNumber(answer?.progress_percent, null);
  return {
    progressPercent:
      percent === null ? null : Math.min(100, Math.max(0, percent)),
  };
}

// Send the review of a course; the comment is left out when it is empty.
// The answer of the backend carries the message to show; a review that was sent before is updated.
export async function reviewCourse(
  courseId,
  { rating, comment },
  { signal } = {},
) {
  const answer = await apiPostJson(
    `/catalog/courses/${encodeURIComponent(courseId)}/review/`,
    { rating, ...(comment ? { comment } : {}) },
    { signal },
  );
  return typeof answer?.detail === "string" ? answer.detail : "";
}

// Load what the member may do with the review of a course: the review sent before, whether a review is allowed and the reason when it is not.
export async function getCourseReviewState({ courseId, signal } = {}) {
  const raw = await apiGet(
    `/catalog/courses/${encodeURIComponent(courseId)}/`,
    { signal },
  );
  return buildCourseReviewState(raw);
}
