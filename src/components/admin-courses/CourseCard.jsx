// Import React state.
import { useState } from 'react';
// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import SmartImage from '../ui/SmartImage';
// Import texts and helpers.
import { adminCoursesText } from '../../data/admin/adminCourses';
import { formatMoney } from '../../utils/formatMoney';
import { humanizeCode } from '../../utils/humanizeCode';

// Shared look of the small round and pill buttons of a card.
const editClass = 'rounded-full bg-alabaster px-2.5 py-1 text-[10.5px] font-semibold transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50';
const iconButtonClass = 'grid size-7 place-items-center rounded-full text-sm transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50';

// Wide cover of a course; a plain icon tile stands in when there is no cover or when the address fails to load.
function CourseCover({ course }) {
  // Read the fallback icon.
  const { coverFallbackIcon: FallbackIcon } = adminCoursesText.table;
  // True once the browser could not load the cover.
  const [failed, setFailed] = useState(false);
  if (!course.coverImageUrl || failed) {
    return (
      <span aria-hidden="true" className="grid size-full place-items-center bg-gold-soft/60 text-4xl text-gold-dark">
        <FallbackIcon />
      </span>
    );
  }
  // The capture handler also sees the error of the image inside.
  return (
    <span onErrorCapture={() => setFailed(true)} className="block size-full">
      <SmartImage src={course.coverImageUrl} alt={course.title} width={480} height={270} className="size-full object-cover" />
    </span>
  );
}

// Status pill and featured pill that sit on top of the cover.
function CourseBadges({ course }) {
  // Read the pill definitions.
  const { statuses, table } = adminCoursesText;
  const { featuredIcon: FeaturedIcon } = table;
  const status = statuses[course.status];
  return (
    <>
      <div className="absolute left-2 top-2">
        {status ? <StatusPill tone={status.tone} className="shadow-card">{status.label}</StatusPill> : course.status && <StatusPill tone="neutral" className="shadow-card">{humanizeCode(course.status)}</StatusPill>}
      </div>
      {course.featured && (
        <div className="absolute right-2 top-2">
          <StatusPill tone="warning" icon={FeaturedIcon} className="shadow-card">
            {table.featuredLabel}
          </StatusPill>
        </div>
      )}
    </>
  );
}

// Price of a course; zero is shown as free and an unknown price as nothing.
function PriceInfo({ course }) {
  // Read the currency and the label of a free course.
  const { currency, freeLabel } = adminCoursesText.table;
  if (course.price === null) return null;
  return <span className="whitespace-nowrap text-xs font-extrabold text-charcoal">{course.price === 0 ? freeLabel : `${currency} ${formatMoney(course.price)}`}</span>;
}

// Lesson and enrolment counts; a count the backend did not send is left out.
function CourseCounts({ course }) {
  // Read the label builders.
  const { lessonLabel, enrolledSuffix } = adminCoursesText.table;
  const parts = [];
  if (course.lessonCount !== null) parts.push(lessonLabel(course.lessonCount));
  if (course.enrollments !== null) parts.push(`${course.enrollments} ${enrolledSuffix}`);
  if (parts.length === 0) return null;
  return <span className="text-right text-[10.5px] text-muted">{parts.join(' · ')}</span>;
}

// Edit, publish or archive, feature or unfeature and delete buttons of a course.
function CourseActions({ course, busy, onEdit, onPublish, onArchive, onToggleFeatured, onDelete }) {
  // Read the labels and icons of the actions.
  const { editLabel, publishLabel, archiveLabel, featureLabel, unfeatureLabel, deleteLabel, deleteIcon: DeleteIcon } = adminCoursesText.table;
  const featureText = course.featured ? unfeatureLabel : featureLabel;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button type="button" disabled={busy} onClick={() => onEdit(course)} aria-label={`${editLabel} ${course.title}`} className={editClass}>
        {editLabel}
      </button>
      {course.status === 'published' ? (
        <button type="button" disabled={busy} onClick={() => onArchive(course)} aria-label={`${archiveLabel} ${course.title}`} className={editClass}>
          {archiveLabel}
        </button>
      ) : (
        <button type="button" disabled={busy} onClick={() => onPublish(course)} aria-label={`${publishLabel} ${course.title}`} className={editClass}>
          {publishLabel}
        </button>
      )}
      <button type="button" disabled={busy} onClick={() => onToggleFeatured(course)} aria-label={`${featureText} ${course.title}`} className={editClass}>
        {featureText}
      </button>
      <button type="button" disabled={busy} onClick={() => onDelete(course)} aria-label={`${deleteLabel}: ${course.title}`} title={deleteLabel} className={`${iconButtonClass} ml-auto`}>
        <DeleteIcon aria-hidden="true" />
      </button>
    </div>
  );
}

// One course as a card: cover with its badges, title, details, price with the counts, the actions and the open archive or delete question ("confirmSlot").
export default function CourseCard({ course, busy, onEdit, onPublish, onArchive, onToggleFeatured, onDelete, confirmSlot }) {
  // Join the category, the level and the trainer into one detail line.
  const detail = [course.category, course.levelLabel, course.trainerName].filter(Boolean).join(' · ');
  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow duration-200 hover:shadow-card-hover">
      <div className="relative aspect-video w-full overflow-hidden bg-gold-soft/60">
        <CourseCover course={course} />
        <CourseBadges course={course} />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="min-w-0">
          <h3 className="break-words text-xs font-extrabold leading-tight">{course.title}</h3>
          {course.subtitle && <p className="mt-0.5 line-clamp-1 text-[10.5px] text-muted">{course.subtitle}</p>}
          {detail && <p className="mt-0.5 text-[10.5px] text-muted">{detail}</p>}
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-gold-soft/70 pt-2">
          <PriceInfo course={course} />
          <CourseCounts course={course} />
        </div>
        <CourseActions course={course} busy={busy} onEdit={onEdit} onPublish={onPublish} onArchive={onArchive} onToggleFeatured={onToggleFeatured} onDelete={onDelete} />
        {confirmSlot}
      </div>
    </li>
  );
}
