// Import React helpers.
import { useCallback, useRef, useState } from 'react';
// Import the API call, the texts and the number converter.
import { enrollInCourse } from '../api/courses.api';
import { coursesText } from '../data/member/courses';
import { toNumber } from '../utils/buildDashboardModel';

// State of a course the member has no relation with yet.
const NONE_STATE = { status: 'none', progress: 0, completed: false, price: 0 };

// Start the state map from the enrollments the backend already knows.
function toStateMap(enrollments) {
  return Object.fromEntries(enrollments.map((item) => [item.courseId, { status: 'enrolled', progress: item.progress, completed: item.completed, price: 0 }]));
}

// Tell whether an error says that the member is already enrolled in the course.
const isAlreadyEnrolled = (error) => error?.status === 400 && /already enrolled|مشترك في هذه الدورة مسبقًا/i.test(error.detail ?? '');

// Own the enrollment state of the marketplace: which courses are enrolled, which need a payment, the request that is running and the failures.
export function useCourseEnrollment(enrollments = []) {
  // State of every course the member enrolled in or has to pay for, keyed by the course identifier.
  const [states, setStates] = useState(() => toStateMap(enrollments));
  // Identifier of the course whose enrollment request is running, or null.
  const [busyId, setBusyId] = useState(null);
  // Error text of the last failed enrollment of each course.
  const [errors, setErrors] = useState({});
  // Guards against a second press in the same moment, before the interface has re-rendered.
  const running = useRef(false);

  // Store the state of one course.
  const setCourseState = useCallback((courseId, next) => {
    setStates((current) => ({ ...current, [courseId]: { ...NONE_STATE, ...next } }));
  }, []);

  // Enroll in a free or included course; a paid course is paid for instead and is ignored here.
  const enroll = useCallback(
    async (course) => {
      if (running.current || (!course.free && !course.included)) return;
      running.current = true;
      setBusyId(course.id);
      setErrors((current) => ({ ...current, [course.id]: '' }));
      try {
        const enrollment = await enrollInCourse(course.id);
        setCourseState(course.id, { status: 'enrolled', progress: enrollment?.progress ?? 0, completed: enrollment?.completed ?? false });
      } catch (error) {
        if (error?.status === 402) {
          // The price changed or the plan no longer covers the course: the card switches to its payment state without an error text.
          setCourseState(course.id, { status: 'pay', price: toNumber(error.body?.price) });
        } else if (isAlreadyEnrolled(error)) {
          // The member is enrolled already, so the card shows the way to the player.
          setStates((current) => ({ ...current, [course.id]: { ...NONE_STATE, ...current[course.id], status: 'enrolled' } }));
        } else {
          setErrors((current) => ({ ...current, [course.id]: error?.detail || coursesText.card.enrollError }));
        }
      } finally {
        running.current = false;
        setBusyId(null);
      }
    },
    [setCourseState],
  );

  // Read the state of one course.
  const getState = useCallback((courseId) => states[courseId] ?? NONE_STATE, [states]);

  // Expose the state reader, the action and the request state.
  return { enroll, getState, busyId, errors };
}
