// Import the HTTP helpers, the model builders and the cover form builder.
import { apiDelete, apiGet, apiPatchJson, apiPostForm, apiPostJson } from './httpClient';
import { buildAdminCourse, buildCourseBody, buildCourseStats } from '../utils/buildAdminCourseModel';
import { buildImageForm } from '../utils/buildImageForm';

// Base path of the course endpoints of the admin console.
const BASE = '/admin/courses';

// Read a list answer: a plain list, or an object that holds the list in "results".
const toList = (raw) => (Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : []);

// Load the courses, drafts included; only the filters that have a value are sent.
export async function getAdminCourses({ status, trainer, q, signal } = {}) {
  const raw = await apiGet(`${BASE}/`, { query: { status, trainer, q }, signal });
  return toList(raw).map(buildAdminCourse);
}

// Load the figures of the statistic tiles.
export async function getAdminCourseStats({ signal } = {}) {
  return buildCourseStats(await apiGet(`${BASE}/stats/`, { signal }));
}

// Load one course with its lessons.
export async function getAdminCourse({ id, signal } = {}) {
  return buildAdminCourse(await apiGet(`${BASE}/${encodeURIComponent(id)}/`, { signal }));
}

// Create a course from validated form values and return the course built from the answer.
export async function createAdminCourse({ values }) {
  return buildAdminCourse(await apiPostJson(`${BASE}/`, buildCourseBody(values)));
}

// Change a course with the body of changed fields and return the course built from the answer.
export async function updateAdminCourse({ id, changes }) {
  return buildAdminCourse(await apiPatchJson(`${BASE}/${encodeURIComponent(id)}/`, changes));
}

// Delete a course; the answer has no body.
export async function deleteAdminCourse({ id }) {
  await apiDelete(`${BASE}/${encodeURIComponent(id)}/`);
}

// Upload the cover of a course and return the course built from the answer.
export async function uploadAdminCourseCover({ id, file }) {
  return buildAdminCourse(await apiPostForm(`${BASE}/${encodeURIComponent(id)}/cover/`, buildImageForm(file)));
}
