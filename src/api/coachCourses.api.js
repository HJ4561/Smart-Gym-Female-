// Import the HTTP helpers, the model builders and the cover form builder.
import { apiDelete, apiGet, apiPatchJson, apiPostForm, apiPostJson } from './httpClient';
import { buildCoachCourse, buildCoachCourses } from '../utils/buildCoachCourseModel';
import { buildImageForm } from '../utils/buildImageForm';

// Base path of the course endpoints of the coach portal.
const BASE = '/coach/courses';

// Build the path of one course.
const coursePath = (id) => `${BASE}/${encodeURIComponent(id)}/`;

// Load the courses of the signed-in coach together with the category names of the course form.
// The backend narrows the courses by the search text (title, subtitle and description), the status, the category and the level; an empty filter is not sent.
export async function getCoachCourses({ q, status, category, level, signal } = {}) {
  const query = { q: q?.trim() || undefined, status: status || undefined, category: category || undefined, level: level || undefined };
  return buildCoachCourses(await apiGet(`${BASE}/`, { query, signal }));
}

// Load one course with its lessons.
export async function getCoachCourse(id, { signal } = {}) {
  return buildCoachCourse(await apiGet(coursePath(id), { signal }));
}

// Create a course from the body of the new-course form; the answer is the new draft.
export async function createCoachCourse(body) {
  return buildCoachCourse(await apiPostJson(`${BASE}/`, body));
}

// Change a draft course with the body of the changed fields and return the course built from the answer.
export async function updateCoachCourse(id, changes) {
  return buildCoachCourse(await apiPatchJson(coursePath(id), changes));
}

// Delete a course; the answer has no body.
export async function deleteCoachCourse(id) {
  await apiDelete(coursePath(id));
}

// Send a draft course to the gym for review and return the course with its new status.
export async function submitCoachCourse(id) {
  return buildCoachCourse(await apiPostJson(`${BASE}/${encodeURIComponent(id)}/submit/`));
}

// Upload the cover of a course as a multipart request and return the course with the new cover address.
export async function uploadCoachCourseCover(id, file) {
  return buildCoachCourse(await apiPostForm(`${BASE}/${encodeURIComponent(id)}/cover/`, buildImageForm(file)));
}
