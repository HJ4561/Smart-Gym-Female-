// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import AsyncState from '../ui/AsyncState';
import ConfirmStep from '../admin-shared/ConfirmStep';
import ListPagination from '../admin-shared/ListPagination';
import CourseCard from './CourseCard';
// Import texts.
import { adminCoursesText } from '../../data/admin/adminCourses';

// Grid of course cards with the archive and delete questions inside the cards and the pagination below.
export default function CoursesGrid({ courses }) {
  // Read the texts of the grid and of the question steps.
  const { table, archiveStep, deleteStep, listLoadingLabel, listErrorMessage } = adminCoursesText;
  const { visible, total, page, pageCount, setPage, rowBusy } = courses;

  // Build the question of a course when one is open; a refused delete offers to archive the course instead.
  const confirmFor = (course) => {
    if (courses.archiveId === course.id) {
      return <ConfirmStep question={archiveStep.question(course)} confirmLabel={archiveStep.confirm} busy={courses.archiveBusy} error={courses.archiveError} onConfirm={() => courses.confirmArchive(course)} onCancel={courses.cancelArchive} />;
    }
    if (courses.deleteId === course.id) {
      return (
        <ConfirmStep question={deleteStep.question(course)} confirmLabel={deleteStep.confirm} busy={courses.deleteBusy} error={courses.deleteError} onConfirm={() => courses.confirmDelete(course)} onCancel={courses.cancelDelete}>
          {courses.deleteError && course.status !== 'archived' && (
            <Button type="button" size="sm" variant="soft" disabled={courses.deleteBusy || rowBusy} onClick={() => courses.archiveInstead(course)}>
              {deleteStep.archiveInstead}
            </Button>
          )}
        </ConfirmStep>
      );
    }
    return null;
  };

  // Render the cards and the pagination.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <div className="flex flex-col gap-3">
        <AsyncState loading={courses.listLoading} error={courses.listError} onRetry={courses.reloadList} loadingLabel={listLoadingLabel} errorMessage={listErrorMessage}>
          <div aria-live="polite">
            {total === 0 ? (
              <p className="rounded-2xl bg-white p-6 text-center text-[10.5px] text-muted shadow-card sm:text-xs">{table.emptyMessage}</p>
            ) : (
              <ul aria-label={table.caption} className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {visible.map((course) => (
                  <CourseCard key={course.id} course={course} busy={rowBusy} onEdit={courses.openEdit} onPublish={courses.publish} onArchive={courses.requestArchive} onToggleFeatured={courses.toggleFeatured} onDelete={courses.requestDelete} confirmSlot={confirmFor(course)} />
                ))}
              </ul>
            )}
          </div>
          <ListPagination
            variant="compact"
            label={table.paginationLabel}
            page={page}
            pageCount={pageCount}
            onPageChange={setPage}
            summary={
              <>
                {table.summaryShowing} <span className="font-bold text-charcoal">{visible.length}</span> {table.summaryOf} <span className="font-bold text-charcoal">{total}</span> {table.summarySuffix}
              </>
            }
          />
        </AsyncState>
      </div>
    </Reveal>
  );
}
