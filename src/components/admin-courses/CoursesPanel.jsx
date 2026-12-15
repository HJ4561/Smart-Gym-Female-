// Import shared pieces.
import AsyncState from '../ui/AsyncState';
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import PanelCard from '../member-shared/PanelCard';
import CourseStats from './CourseStats';
import CourseFilters from './CourseFilters';
import CoursesGrid from './CoursesGrid';
import CourseForm from './CourseForm';
// Import the hook and the texts.
import { useAdminCourses } from '../../hooks/useAdminCourses';
import { adminCoursesText } from '../../data/admin/adminCourses';
import { adminSharedText } from '../../data/admin/adminShared';

// Content of the courses tab: the tiles, the filters, the form panel and the course list.
// The component is mounted when the tab opens for the first time, which is when the courses load.
export default function CoursesPanel() {
  // Read the texts of the states.
  const { loadingLabel, errorMessage, form: formText } = adminCoursesText;
  const { actions } = adminSharedText;
  // Get the state and actions of the course list.
  const courses = useAdminCourses();
  const { form } = courses;

  // Render the tiles, the toolbar, the notice, the open panel and the list.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <AsyncState loading={courses.statsLoading} error={courses.statsError} onRetry={courses.reloadStats} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {courses.stats && <CourseStats stats={courses.stats} />}
      </AsyncState>
      <CourseFilters courses={courses} />
      <FormAlert status={courses.notice.status} message={courses.notice.message} />
      {form && form.detail === 'loading' && (
        <PanelCard as="section" aria-label={formText.editTitle} className="text-xs text-muted">
          <p role="status">{formText.detailLoading}</p>
        </PanelCard>
      )}
      {form && form.detail === 'error' && (
        <PanelCard as="section" aria-label={formText.editTitle} className="flex flex-col gap-2.5">
          <p role="alert" className="text-xs font-medium text-red-700">
            {formText.detailError}
          </p>
          <div className="flex items-center gap-2">
            <Button type="button" size="sm" onClick={courses.retryDetail}>
              {formText.retry}
            </Button>
            <Button type="button" variant="light" size="sm" onClick={courses.closeForm}>
              {actions.cancel}
            </Button>
          </div>
        </PanelCard>
      )}
      {form && form.detail === 'ready' && (
        <CourseForm
          key={`${form.mode}-${form.course?.id ?? 'new'}`}
          mode={form.mode}
          course={form.course}
          trainers={courses.trainers}
          busy={courses.formBusy}
          error={courses.formError}
          fieldErrors={courses.formFieldErrors}
          onSubmit={courses.saveCourse}
          onCancel={courses.closeForm}
        />
      )}
      <CoursesGrid courses={courses} />
    </div>
  );
}
