// Import the HTTP helpers.
import { apiGet, apiPostJson } from './httpClient';
// Import the builders of the class answers.
import { buildBookingResult, buildClassesModel, buildClassPosts } from '../utils/buildClassesModel';

// Load the weekly timetable together with the booking state of the member, narrowed by the search text, a level, a category and a coach (identifier).
// An empty filter is not sent, so a call without filters returns the whole timetable.
export async function getClasses({ q, level, category, trainer, signal } = {}) {
  const query = { q: q || undefined, level: level || undefined, category: category || undefined, trainer: trainer || undefined };
  return buildClassesModel(await apiGet('/classes/', { query, signal }));
}

// Book a standing weekly spot; the server answers "enrolled" or, for a full class, "waitlist".
export async function bookClass(classId, { signal } = {}) {
  return buildBookingResult(await apiPostJson(`/classes/${encodeURIComponent(classId)}/book/`, {}, { signal }));
}

// Leave a class or its waitlist; the answer is the sentence of the backend, or an empty text when it has none.
// With a date the call cancels one paid session of the class instead, and the date travels as the JSON body; without a date no body is sent.
export async function cancelClass(classId, { date, signal } = {}) {
  const body = typeof date === 'string' && date !== '' ? { date } : undefined;
  const answer = await apiPostJson(`/classes/${encodeURIComponent(classId)}/cancel/`, body, { signal });
  return typeof answer?.detail === 'string' ? answer.detail.trim() : '';
}

// Load what the coach shares with a class the member is booked into: messages and approved videos, newest first.
export async function getClassPosts({ classId, signal } = {}) {
  return buildClassPosts(await apiGet(`/classes/${encodeURIComponent(classId)}/posts/`, { signal }));
}
