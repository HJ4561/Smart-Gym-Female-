// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import FilterToolbar from '../../components/ui/FilterToolbar';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import PanelCard from '../../components/member-shared/PanelCard';
import AdminTabs from '../../components/admin-shared/AdminTabs';
import ListPagination from '../../components/admin-shared/ListPagination';
import Reveal from '../../components/ui/Reveal';
// Import the rows, the hook and the texts.
import CoachEnrolmentRow from '../../components/coach-students/CoachEnrolmentRow';
import CoachClientRow from '../../components/coach-students/CoachClientRow';
import { useCoachStudents } from '../../hooks/useCoachStudents';
import { coachStudentsText } from '../../data/coach/students';
import { t as tr } from '../../i18n/translate';

// Students of the coach: the members who follow her courses with their progress, and her 1-on-1 clients, with a search, course and status filters and browser pagination.
export default function CoachStudentsPage() {
  // Read the texts of the header, the tabs, the search and the states.
  const { header, tabs, search, filters, row, empty, pagination, loadingLabel, errorMessage } = coachStudentsText;
  const students = useCoachStudents();
  const emptyMessage = students.searching ? empty.search : students.filtering ? empty.filters : empty[students.tab];
  // The course and status filters sit behind the "Filters" button and apply to the courses tab only.
  const filterControls =
    students.tab === 'courses'
      ? [
          { id: 'course', label: filters.course.label, value: students.course, onChange: students.setCourse, options: students.courseOptions },
          { id: 'status', label: filters.status.label, value: students.status, onChange: students.setStatus, options: filters.status.options },
        ]
      : [];

  // Render the header, the tabs with the search and the filters, the rows and the pagination.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Students")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="coach-students-title" />
      <FilterToolbar
        leading={
          <AdminTabs
            tabs={[
              { id: 'courses', label: tabs.courses(students.counts.courses) },
              { id: 'clients', label: tabs.clients(students.counts.clients) },
            ]}
            active={students.tab}
            onChange={students.setTab}
            label={tabs.label}
          />
        }
        filters={filterControls}
        search={{ value: students.query, onChange: students.setQuery, placeholder: search.placeholder, label: search.label }}
      />
      <Reveal from="up" distance={30} duration={0.6}>
        <PanelCard role="tabpanel" id={`${students.tab}-panel`} aria-labelledby={`${students.tab}-tab`} className="flex flex-col gap-3 bg-transparent p-0 shadow-none hover:shadow-none sm:p-0">
          <AsyncState loading={students.loading} error={students.error} onRetry={students.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
            {students.total === 0 ? (
              <p className="rounded-2xl bg-white p-6 text-center text-[10.5px] text-muted shadow-card sm:text-xs">{emptyMessage}</p>
            ) : (
              <div aria-live="polite" className="flex flex-col gap-3">
                <ul aria-label={row.listLabel} className="grid grid-cols-1 gap-2.5 md:grid-cols-2 2xl:grid-cols-3">
                  {students.visible.map((item) => (students.tab === 'courses' ? <CoachEnrolmentRow key={item.id ?? `${item.memberId}-${item.courseId}`} enrolment={item} /> : <CoachClientRow key={item.memberId ?? item.email} client={item} />))}
                </ul>
                {students.pageCount > 1 && (
                  <ListPagination
                    variant="compact"
                    label={pagination.label}
                    page={students.page}
                    pageCount={students.pageCount}
                    onPageChange={students.setPage}
                    summary={
                      <>
                        {pagination.showing} <span className="font-bold text-charcoal">{students.visible.length}</span> {pagination.of} <span className="font-bold text-charcoal">{students.total}</span> {pagination.suffix}
                      </>
                    }
                  />
                )}
              </div>
            )}
          </AsyncState>
        </PanelCard>
      </Reveal>
    </div>
  );
}
