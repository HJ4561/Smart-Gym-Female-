// Import React helpers and the router helpers.
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import AdminTabs from '../../components/admin-shared/AdminTabs';
import FilterToolbar from '../../components/ui/FilterToolbar';
// Import the course sections.
import CoachCourseGrid from '../../components/coach-courses/CoachCourseGrid';
import CoachCourseForm from '../../components/coach-courses/CoachCourseForm';
// Import the hooks, the texts and the helpers.
import { useCoachCourses } from '../../hooks/useCoachCourses';
import { useCoachCourseEditor } from '../../hooks/useCoachCourseEditor';
import { useActionNotice } from '../../hooks/useActionNotice';
import { COACH_COURSE_LEVELS, COACH_COURSE_TABS, describeCoachCourseSave } from '../../utils/buildCoachCourseModel';
import { buildCoachCoursePath } from '../../constants/routes';
import { coachCoursesText } from '../../data/coach/courses';
import { t as tr } from '../../i18n/translate';

// Courses of the coach: the tabs, the cards and the editor that opens from the "+ New course" button or from the address "?new=1".
export default function CoachCoursesPage() {
  // Read the texts of the header, the tabs and the states.
  const { header, tabs, search, filters, loadingLabel, errorMessage, messages } = coachCoursesText;
  const courses = useCoachCourses();
  const editor = useCoachCourseEditor();
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const { notice, show } = useActionNotice();
  // The editor starts open when the address asks for a new course.
  const [editing, setEditing] = useState(() => params.get('new') === '1');

  // Remove the "new" parameter once it has been read, so a reload does not open the editor again.
  useEffect(() => {
    if (!params.has('new')) return;
    const next = new URLSearchParams(params);
    next.delete('new');
    setParams(next, { replace: true });
  }, [params, setParams]);

  // Show the notice that another page passed through the router state (for example after a delete), once.
  useEffect(() => {
    const passed = location.state?.notice;
    if (!passed?.message) return;
    show(passed.status, passed.message);
    navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate, show]);

  // Create the draft, send it for review when asked, and open its detail page; a refused cover upload or a refused send still opens the page and carries the refusal as an error notice.
  const handleSubmit = async ({ values, file, submit }) => {
    const result = await editor.save({ values, file, submit });
    if (!result.ok) return;
    setEditing(false);
    navigate(buildCoachCoursePath(result.course.id), { state: { notice: describeCoachCourseSave(result, messages.created) } });
  };

  // Render the header, the tabs, the notice and the cards.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("My Courses")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="coach-courses-title">
        <Button type="button" size="sm" onClick={() => setEditing(true)}>
          {header.newLabel}
        </Button>
      </MemberPageHeader>
      <FilterToolbar
        leading={<AdminTabs tabs={COACH_COURSE_TABS.map((tab) => ({ id: tab.id, label: `${tabs.labels[tab.id]} (${courses.counts[tab.id]})` }))} active={courses.tab} onChange={courses.setTab} label={tabs.label} />}
        search={{ value: courses.query, onChange: courses.setQuery, placeholder: search.placeholder, label: search.label }}
        filters={[
          { id: 'category', label: filters.category.label, value: courses.category, onChange: courses.setCategory, options: courses.categoryOptions },
          { id: 'level', label: filters.level.label, value: courses.level, onChange: courses.setLevel, options: COACH_COURSE_LEVELS },
        ]}
      />
      <FormAlert status={notice.status} message={notice.message} />
      <div role="tabpanel" id={`${courses.tab}-panel`} aria-labelledby={`${courses.tab}-tab`}>
        <AsyncState loading={courses.loading} error={courses.error} onRetry={courses.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
          <CoachCourseGrid courses={courses.visible} hasCourses={courses.hasCourses} searching={courses.filtering} onCreate={() => setEditing(true)} />
        </AsyncState>
      </div>
      {editing && <CoachCourseForm mode="add" course={null} categories={courses.categories} busy={editor.busy} error={editor.error} fieldErrors={editor.fieldErrors} coverError={editor.coverError} onSubmit={handleSubmit} onCancel={() => setEditing(false)} />}
    </div>
  );
}
