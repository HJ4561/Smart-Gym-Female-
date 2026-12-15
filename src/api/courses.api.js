// Import the HTTP helper and the membership call.
import { apiGet, apiPostJson } from './httpClient';
import { getMyMembership } from './memberMembership.api';
// Import the model builders.
import { buildCourses, buildEnrollments } from '../utils/buildCourseModel';

// Run an optional request: a failure becomes the fallback value, but a cancelled request is passed on.
async function optional(request, fallback) {
  try {
    return await request;
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    return fallback;
  }
}

// Load the course marketplace: every course, the enrollments of the member and the name of the plan of the member.
// The course list is required, so its failure rejects and the page shows its error state; the other two requests are optional.
export async function getCourses({ signal } = {}) {
  const [courses, enrollments, membership] = await Promise.all([
    apiGet('/catalog/courses/', { signal }),
    optional(apiGet('/catalog/enrollments/', { signal }), []),
    optional(getMyMembership({ signal }), null),
  ]);
  const planName = membership?.plan?.display_name;
  return {
    passLabel: typeof planName === 'string' ? planName.trim() : '',
    courses: buildCourses(courses),
    enrollments: buildEnrollments(enrollments),
  };
}

// Load the courses of the marketplace narrowed by the search text, a category, a level, the featured flag and a sort order ("price", "-price", "rating" or "newest").
// An empty filter is not sent, so a call without filters returns every course.
export async function getCourseList({ q, category, level, featured, sort, signal } = {}) {
  const query = {
    q: q || undefined,
    category: category || undefined,
    level: level || undefined,
    featured: featured ? 'true' : undefined,
    sort: sort || undefined,
  };
  return buildCourses(await apiGet('/catalog/courses/', { query, signal }));
}

// Enroll the member in a course and return the new enrollment.
// A paid course answers 402; that error is thrown on as it is, so the caller can switch the card to its payment state.
export async function enrollInCourse(courseId, { signal } = {}) {
  const answer = await apiPostJson('/catalog/enrollments/', { course_id: courseId }, { signal });
  return buildEnrollments([answer])[0] ?? null;
}
