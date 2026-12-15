// Import the HTTP helper and the membership call.
import { apiGet, apiPostJson } from './httpClient';
import { getMyMembership } from './memberMembership.api';
// Import the model builders.
import { buildCourse, buildCourses, buildEnrollments } from '../utils/buildCourseModel';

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
// Load the page of one course: the course, its coach, its lessons (links only for enrolled members), the
// approved reviews and the member's own review. The enrolment, when there is one, comes from the member's list.
export async function getCourseDetail({ courseId, signal } = {}) {
  const [raw, enrollments] = await Promise.all([
    apiGet(`/catalog/courses/${encodeURIComponent(courseId)}/`, { signal }),
    optional(apiGet('/catalog/enrollments/', { signal }), []),
  ]);
  const course = buildCourse(raw);
  if (!course) return null;
  const mine = buildEnrollments(enrollments).filter((e) => String(e.courseId) === String(course.id));
  const trainer = raw.trainer && typeof raw.trainer === 'object' ? raw.trainer : {};
  return {
    course: { ...course, description: typeof raw.description === 'string' ? raw.description : '',
      rating: Number(raw.rating) || 0, totalReviews: Number(raw.total_reviews) || 0, enrolledCount: Number(raw.total_enrolled) || 0 },
    coach: trainer.id ? { id: trainer.id, name: trainer.user?.full_name || '', title: trainer.title || '',
      photo: /^https?:\/\//.test(trainer.photo_url || '') ? trainer.photo_url : '', rating: Number(trainer.rating) || 0 } : null,
    lessons: (Array.isArray(raw.modules) ? raw.modules : []).map((m) => ({
      id: m.id, title: m.title || '', description: m.description || '', week: Number(m.week_number) || 0,
      day: Number(m.day_number) || 0, minutes: Number(m.duration_minutes) || 0, hasVideo: Boolean(m.video_url),
    })),
    enrolled: raw.enrolled === true,
    reviews: (Array.isArray(raw.reviews) ? raw.reviews : []).map((r) => ({
      id: r.id, name: r.member_name || '', rating: Number(r.rating) || 0, comment: r.comment || '', date: r.created_at || '',
    })),
    enrollments: mine,
  };
}

export async function enrollInCourse(courseId, { signal } = {}) {
  const answer = await apiPostJson('/catalog/enrollments/', { course_id: courseId }, { signal });
  return buildEnrollments([answer])[0] ?? null;
}
