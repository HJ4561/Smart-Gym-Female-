// Import the API calls, the model helpers, the texts and the shared hook.
import { createCoachCourse, submitCoachCourse, updateCoachCourse, uploadCoachCourseCover } from '../api/coachCourses.api';
import { buildCoachCourseBody, buildCoachCourseChanges } from '../utils/buildCoachCourseModel';
import { adminSharedText } from '../data/admin/adminShared';
import { useAdminMutation } from './useAdminMutation';

// Pick the sentence that explains a refused request: the sentence of the backend, the messages of its fields, or a generic text.
const refusalOf = (result) => result.error || Object.values(result.fieldErrors ?? {}).filter(Boolean).join(' ') || adminSharedText.fallbackError;

// Run the save of the course form: create a draft or send the changed fields of an edit, upload the cover when a file was chosen and, when asked, send the course for review.
// The requests cannot be one, so a course that was saved while its cover or its send failed is reported as a success with a message for the part that failed.
export function useCoachCourseEditor() {
  // One mutation for the course, one for the cover and one for the send, so each keeps its own refusal.
  const courseMutation = useAdminMutation();
  const coverMutation = useAdminMutation();
  const submitMutation = useAdminMutation();

  // Save the validated values. The result is { ok: false } when the course was refused, otherwise { ok: true, course, coverError, submitted, submitError }.
  const save = async ({ values, file = null, original = null, submit = false }) => {
    coverMutation.reset();
    submitMutation.reset();
    let course = original;
    // A new course is always posted; an edit sends only what changed and sends nothing when nothing changed.
    const changes = original ? buildCoachCourseChanges(values, original) : null;
    if (!original || Object.keys(changes).length > 0) {
      const result = await courseMutation.run(() => (original ? updateCoachCourse(original.id, changes) : createCoachCourse(buildCoachCourseBody(values))));
      if (!result.ok) return { ok: false };
      course = result.value;
    }
    // The cover is uploaded after the course exists; a failure keeps the saved course.
    let coverError = '';
    if (file) {
      const cover = await coverMutation.run(() => uploadCoachCourseCover(course.id, file));
      if (cover.ok) course = cover.value;
      else coverError = refusalOf(cover);
    }
    // The send for review comes last, so the gym receives the saved version; a refusal keeps the saved draft.
    let submitted = false;
    let submitError = '';
    if (submit) {
      const sent = await submitMutation.run(() => submitCoachCourse(course.id));
      if (sent.ok) {
        course = sent.value;
        submitted = true;
      } else {
        submitError = refusalOf(sent);
      }
    }
    return { ok: true, course, coverError, submitted, submitError };
  };

  return {
    save,
    busy: courseMutation.busy || coverMutation.busy || submitMutation.busy,
    error: courseMutation.error,
    fieldErrors: courseMutation.fieldErrors,
    coverError: coverMutation.error,
  };
}
