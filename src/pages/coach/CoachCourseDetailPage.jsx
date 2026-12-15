// Import React helpers and the router helpers.
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { MdArrowBack } from 'react-icons/md';
// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import FormAlert from '../../components/ui/FormAlert';
import PanelCard from '../../components/member-shared/PanelCard';
// Import the course sections.
import CoachCourseHeader from '../../components/coach-courses/CoachCourseHeader';
import CoachLessonList from '../../components/coach-courses/CoachLessonList';
import CoachCourseActions from '../../components/coach-courses/CoachCourseActions';
import CoachCourseForm from '../../components/coach-courses/CoachCourseForm';
// Import the hooks, the texts and the helpers.
import { useCoachCourse } from '../../hooks/useCoachCourse';
import { useCoachCourseCategories } from '../../hooks/useCoachCourseCategories';
import { useCoachCourseEditor } from '../../hooks/useCoachCourseEditor';
import { COACH_ROUTES } from '../../constants/routes';
import { coachCoursesText } from '../../data/coach/courses';
import { describeCoachCourseSave } from '../../utils/buildCoachCourseModel';

// Detail page of one course: cover, status, the note of the gym, the figures, the description, the lessons by week and the actions of the status.
export default function CoachCourseDetailPage() {
  // Read the texts of the page.
  const { detail, messages } = coachCoursesText;
  const { courseId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const state = useCoachCourse(courseId);
  const editor = useCoachCourseEditor();
  // The category names of the editor come from the list answer; a failed list only leaves the category of the course itself.
  const categories = useCoachCourseCategories();
  const [params, setParams] = useSearchParams();
  const [editing, setEditing] = useState(false);
  const { show } = state;

  // Show the notice that the previous page passed through the router state (after a create), once.
  useEffect(() => {
    const passed = location.state?.notice;
    if (!passed?.message) return;
    show(passed.status, passed.message);
    navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate, show]);

  // Delete the course and go back to the list; the list shows the notice once.
  const handleDelete = async () => {
    if (await state.remove()) navigate(COACH_ROUTES.COURSES, { state: { notice: { status: 'success', message: messages.deleted } } });
  };

  // Save the edit and send it for review when asked; the returned course replaces the shown one and a refused cover upload or a refused send is shown as an error.
  const handleSubmit = async ({ values, file, submit }) => {
    const result = await editor.save({ values, file, original: state.course, submit });
    if (!result.ok) return;
    setEditing(false);
    state.applyCourse(result.course);
    const notice = describeCoachCourseSave(result, messages.saved);
    state.show(notice.status, notice.message);
  };

  const { course } = state;
  const isDraft = course?.status === 'draft';
  const canEdit = isDraft || course?.status === 'published';
  const wantsEdit = params.get('edit') === '1';

  // The address "?edit=1" (from the Edit button of a card) opens the editor of a draft or a live course once the course is loaded, then the parameter is removed so a reload does not open it again.
  useEffect(() => {
    if (!wantsEdit || !course) return;
    if (canEdit) setEditing(true);
    const next = new URLSearchParams(params);
    next.delete('edit');
    setParams(next, { replace: true });
  }, [wantsEdit, course, canEdit, params, setParams]);
  // Render the back link, the notice and the course; a wrong or foreign address shows the not-found message.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={course?.title || detail.backLabel} noindex />
      <Link to={COACH_ROUTES.COURSES} className="inline-flex w-fit items-center gap-1 text-[11px] font-bold text-gold-deep hover:underline">
        <MdArrowBack aria-hidden="true" className="size-4" />
        {detail.backLabel}
      </Link>
      <FormAlert status={state.notice.status} message={state.notice.message} />
      {state.isNotFound ? (
        <p role="alert" className="rounded-2xl bg-white p-6 text-center text-xs text-muted shadow-card">
          {detail.notFound}
        </p>
      ) : (
        <AsyncState loading={state.loading} error={state.error} onRetry={state.reload} loadingLabel={detail.loadingLabel} errorMessage={detail.errorMessage}>
          {course && (
            <>
              <CoachCourseHeader course={course} canChangeCover={isDraft} coverBusy={state.coverBusy} coverError={state.coverError} onChangeCover={state.changeCover} />
              <CoachCourseActions
                course={course}
                canSubmit={state.canSubmit}
                step={state.step}
                busy={state.stepBusy}
                error={state.stepError}
                onEdit={() => setEditing(true)}
                onAskSubmit={state.askSubmit}
                onAskDelete={state.askDelete}
                onDismiss={state.dismissStep}
                onSubmit={state.submit}
                onDelete={handleDelete}
              />
              <PanelCard as="section" aria-label={detail.aboutTitle} className="flex flex-col gap-1.5">
                <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-dark">
                  <detail.aboutIcon aria-hidden="true" className="size-4" />
                  {detail.aboutTitle}
                </h3>
                <p className="whitespace-pre-line text-xs leading-relaxed">{course.description || detail.noDescription}</p>
              </PanelCard>
              <CoachLessonList lessons={course.lessons} />
            </>
          )}
        </AsyncState>
      )}
      {editing && course && <CoachCourseForm mode="edit" course={course} categories={categories} busy={editor.busy} error={editor.error} fieldErrors={editor.fieldErrors} coverError={editor.coverError} onSubmit={handleSubmit} onCancel={() => setEditing(false)} />}
    </div>
  );
}
