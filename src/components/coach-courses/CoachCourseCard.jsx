// Import shared pieces.
import SmartImage from '../ui/SmartImage';
import Button from '../ui/Button';
import StatusPill from '../member-shared/StatusPill';
// Import texts and helpers.
import { coachCoursesText } from '../../data/coach/courses';
import { buildCoachCoursePath } from '../../constants/routes';
import { formatMoney } from '../../utils/formatMoney';

// Status pill of a course: a draft that carries a note from the gym reads "Changes requested"; a status that is not listed shows its own label on a neutral pill.
export function CourseStatusPill({ course }) {
  const { statuses } = coachCoursesText;
  const key = course.status === 'draft' && course.reviewNote ? 'changes' : course.status;
  const entry = statuses[key];
  if (entry) return <StatusPill tone={entry.tone}>{entry.label}</StatusPill>;
  return course.statusLabel ? <StatusPill tone="neutral">{course.statusLabel}</StatusPill> : null;
}

// One course of the list as a card: a wide cover with the status and the price on it, the title, the category and level chips, the figures, and two actions.
// "Details" opens the detail page; "Edit" opens the detail page with the editor open and is available for drafts and live courses.
export default function CoachCourseCard({ course }) {
  // Read the texts and the icons of the card.
  const { currency, freeLabel, card } = coachCoursesText;
  const { coverFallbackIcon: FallbackIcon, detailIcon: DetailIcon, editIcon: EditIcon, lockedIcon: LockedIcon, lessonsIcon: LessonsIcon, enrolledIcon: EnrolledIcon, categoryIcon: CategoryIcon, levelIcon: LevelIcon } = card;
  const price = course.price > 0 ? `${currency} ${formatMoney(course.price)}` : freeLabel;
  const detailPath = buildCoachCoursePath(course.id);
  const canEdit = course.status === 'draft' || course.status === 'published';

  // Render the cover, the details, and the footer with the two actions.
  return (
    <li className="flex">
      <article className="group flex w-full flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow duration-200 hover:shadow-card-hover">
        <div className="relative block aspect-[2/1] w-full overflow-hidden bg-alabaster">
          {course.coverUrl ? (
            <SmartImage src={course.coverUrl} alt={course.title} width={480} height={240} className="absolute inset-0 transition-transform duration-300 group-hover:scale-105" />
          ) : (
            <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-linear-to-br from-gold-soft via-alabaster to-cream text-3xl text-gold-deep/60">
              <FallbackIcon />
            </span>
          )}
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-charcoal/55 to-transparent" />
          <span className="absolute left-2 top-2">
            <CourseStatusPill course={course} />
          </span>
          <span className="absolute bottom-2 right-2 rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-extrabold text-charcoal shadow-card">{price}</span>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-3">
          <h3 className="line-clamp-2 text-sm font-extrabold leading-snug">{course.title}</h3>
          <div className="flex flex-wrap gap-1.5">
            {course.category && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft/70 px-2 py-0.5 text-[10.5px] font-bold text-gold-dark">
                <CategoryIcon aria-hidden="true" className="size-3" />
                {course.category}
              </span>
            )}
            {course.levelLabel && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[10.5px] font-bold text-sky-700">
                <LevelIcon aria-hidden="true" className="size-3" />
                {course.levelLabel}
              </span>
            )}
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-charcoal/10 pt-2 text-[11px] font-semibold text-muted">
            <span className="inline-flex items-center gap-1">
              <LessonsIcon aria-hidden="true" className="size-3.5 text-emerald-600" />
              {card.lessons(course.lessonCount)}
            </span>
            <span className="inline-flex items-center gap-1">
              <EnrolledIcon aria-hidden="true" className="size-3.5 text-sky-600" />
              {card.enrolled(course.enrolled)}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button to={detailPath} size="sm" variant="dark" aria-label={card.detailAria(course.title)} icon={<DetailIcon aria-hidden="true" className="size-4" />}>
              {card.detailLabel}
            </Button>
            {canEdit ? (
              <Button to={`${detailPath}?edit=1`} size="sm" variant="soft" aria-label={card.editAria(course.title)} icon={<EditIcon aria-hidden="true" className="size-4" />}>
                {card.editLabel}
              </Button>
            ) : (
              <Button type="button" size="sm" variant="soft" disabled title={card.editLockedHint} aria-label={card.editAria(course.title)} icon={<LockedIcon aria-hidden="true" className="size-4" />}>
                {card.editLabel}
              </Button>
            )}
          </div>
        </div>
      </article>
    </li>
  );
}
