// Import React helpers.
import { useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { deleteCoachCourse, getCoachCourse, submitCoachCourse, uploadCoachCourseCover } from '../api/coachCourses.api';
import { canPublish } from '../utils/buildAdminCourseModel';
import { validateImageFile } from '../utils/buildImageForm';
import { adminSharedText } from '../data/admin/adminShared';
import { coachCoursesText } from '../data/coach/courses';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useRefreshableResource } from './useRefreshableResource';

// Messages shown after actions.
const { messages } = coachCoursesText;

// Fetcher of the resource hook: it receives the params object and calls the course endpoint.
const loadCourse = ({ id, signal }) => getCoachCourse(id, { signal });

// Pick the sentence that explains a refused request: the sentence of the backend, the messages of its fields, or a generic text.
const refusalOf = (result) => result.error || Object.values(result.fieldErrors ?? {}).filter(Boolean).join(' ') || adminSharedText.fallbackError;

// Own one course of the coach: the loaded course, the two confirm questions, the submit, delete and cover actions and their notices.
export function useCoachCourse(courseId) {
  // Load the course; the answer of an edit or of an action replaces the copy that is shown.
  const resource = useRefreshableResource(loadCourse, { id: courseId });
  const [course, setCourse] = useState(null);
  const [source, setSource] = useState(null);
  if (resource.data !== source) {
    setSource(resource.data);
    setCourse(resource.data);
  }

  // Result message of the last action and the question that is open ("submit", "delete" or none).
  const { notice, show } = useActionNotice();
  const [step, setStep] = useState(null);
  const [coverProblem, setCoverProblem] = useState('');
  const stepMutation = useAdminMutation();
  const coverMutation = useAdminMutation();

  // Open one of the two questions after forgetting an older refusal.
  const ask = (name) => {
    stepMutation.reset();
    setStep(name);
  };
  // Close the open question.
  const dismissStep = () => {
    stepMutation.reset();
    setStep(null);
  };

  // Send the course for review; the returned course replaces the shown one and a refusal is shown as it is.
  const submit = async () => {
    const result = await stepMutation.run(() => submitCoachCourse(courseId));
    // A press that was ignored because a request was already running, or a cancelled request, changes nothing.
    if (!result.ok && !result.fieldErrors) return false;
    setStep(null);
    if (!result.ok) {
      show('error', refusalOf(result));
      return false;
    }
    setCourse(result.value);
    show('success', messages.submitted);
    return true;
  };

  // Delete the course; a refusal stays inside the question so the coach can read it.
  const remove = async () => {
    const result = await stepMutation.run(() => deleteCoachCourse(courseId));
    return result.ok;
  };

  // Check and upload a new cover at once.
  const changeCover = async (file) => {
    const problem = validateImageFile(file);
    setCoverProblem(problem);
    if (!file || problem) return;
    const result = await coverMutation.run(() => uploadCoachCourseCover(courseId, file));
    if (!result.ok) return;
    setCourse(result.value);
    show('success', messages.coverUpdated);
  };

  return {
    course,
    loading: resource.loading,
    error: resource.error,
    isNotFound: resource.error?.status === 404,
    reload: resource.reload,
    notice,
    show,
    applyCourse: setCourse,
    canSubmit: canPublish(course),
    step,
    askSubmit: () => ask('submit'),
    askDelete: () => ask('delete'),
    dismissStep,
    stepBusy: stepMutation.busy,
    stepError: stepMutation.error || Object.values(stepMutation.fieldErrors).filter(Boolean).join(' '),
    submit,
    remove,
    coverBusy: coverMutation.busy,
    coverError: coverProblem || coverMutation.error || Object.values(coverMutation.fieldErrors).filter(Boolean).join(' '),
    changeCover,
  };
}
