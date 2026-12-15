// Import shared pieces.
import SmartImage from '../ui/SmartImage';
import RatingBadge from '../member-shared/RatingBadge';
import { CourseStatusPill } from './CoachCourseCard';
// Import texts and helpers.
import { coachCoursesText } from '../../data/coach/courses';
import { formatMoney } from '../../utils/formatMoney';

// One small figure of the course: a coloured icon badge with its label and value.
function Figure({ label, icon: Icon, tone, children }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl bg-white p-2.5 shadow-card">
      <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-lg text-lg ${tone}`}>
        <Icon />
      </span>
      <div className="min-w-0">
        <dt className="text-[9px] font-bold uppercase tracking-wider text-muted">{label}</dt>
        <dd className="text-sm font-extrabold leading-tight">{children}</dd>
      </div>
    </div>
  );
}

// One small chip of the hero: an icon with a short fact about the course.
function InfoChip({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-charcoal">
      <Icon aria-hidden="true" className="size-3.5 text-gold-deep" />
      {children}
    </span>
  );
}

// Top part of the course detail page: a cover banner with the status, the title and the facts of the course, the note of the gym and the four figures.
// The change button is shown only when "canChangeCover" is true; "coverError" is the message of the last cover check or upload.
export default function CoachCourseHeader({ course, canChangeCover, coverBusy, coverError, onChangeCover }) {
  // Read the texts and the icons of the header.
  const { detail, currency, freeLabel } = coachCoursesText;
  const { coverFallbackIcon: FallbackIcon, figures, infoIcons } = detail;
  const price = course.price > 0 ? `${currency} ${formatMoney(course.price)}` : freeLabel;
  // Facts shown as chips; the ones the course does not have are left out.
  const chips = [
    { key: 'category', icon: infoIcons.category, text: course.category },
    { key: 'level', icon: infoIcons.level, text: course.levelLabel },
    { key: 'weeks', icon: infoIcons.weeks, text: course.durationWeeks === null ? '' : detail.infoLabels.weeks(course.durationWeeks) },
    { key: 'daysPerWeek', icon: infoIcons.daysPerWeek, text: course.daysPerWeek === null ? '' : detail.infoLabels.daysPerWeek(course.daysPerWeek) },
    { key: 'minutesPerSession', icon: infoIcons.minutesPerSession, text: course.minutesPerSession === null ? '' : detail.infoLabels.minutesPerSession(course.minutesPerSession) },
  ].filter((chip) => chip.text);

  // Render the banner, the note and the figures.
  return (
    <section aria-label={course.title} className="flex flex-col gap-2.5">
      <div className="relative isolate overflow-hidden rounded-2xl bg-charcoal shadow-card">
        <div className="relative aspect-[16/10] w-full sm:aspect-[24/7]">
          {course.coverUrl ? (
            <SmartImage src={course.coverUrl} alt={detail.coverAlt(course.title)} width={960} height={360} className="absolute inset-0 size-full object-cover" />
          ) : (
            <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-linear-to-br from-charcoal via-charcoal to-gold-deep text-5xl text-gold/50">
              <FallbackIcon />
            </span>
          )}
          <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-charcoal/90 via-charcoal/40 to-transparent" />
          <div className="absolute left-3 top-3 flex items-center gap-2">
            <CourseStatusPill course={course} />
          </div>
          <span className="absolute right-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-extrabold text-charcoal shadow-card">{price}</span>
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-3 sm:p-4">
            <h2 className="text-lg font-extrabold leading-tight text-white sm:text-2xl">{course.title}</h2>
            {chips.length > 0 && (
              <ul className="flex flex-wrap gap-1.5">
                {chips.map((chip) => (
                  <li key={chip.key}>
                    <InfoChip icon={chip.icon}>{chip.text}</InfoChip>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {(canChangeCover || coverError) && (
          <div className="flex flex-wrap items-center gap-2 bg-white px-3 py-2">
            {canChangeCover && (
              <label className="inline-flex h-7 w-fit cursor-pointer items-center rounded-lg bg-gold-soft px-3 text-[11px] font-bold transition-colors focus-within:outline-2 focus-within:outline-gold hover:bg-gold has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60">
                {detail.changeCoverLabel}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={coverBusy}
                  className="sr-only"
                  onChange={(event) => {
                    onChangeCover(event.target.files?.[0] ?? null);
                    // Clearing the chooser lets the same file be picked again after a refusal.
                    event.target.value = '';
                  }}
                />
              </label>
            )}
            {coverError && (
              <p role="alert" className="text-[11px] font-medium text-red-600">
                {coverError}
              </p>
            )}
          </div>
        )}
      </div>
      {course.reviewNote && (
        <div role="note" aria-label={detail.noteTitle} className="flex flex-col gap-0.5 rounded-2xl border-l-4 border-amber-400 bg-amber-50 p-3.5 shadow-card">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">{detail.noteTitle}</p>
          <p className="whitespace-pre-line text-xs text-amber-950">{course.reviewNote}</p>
        </div>
      )}
      <dl aria-label={figures.label} className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Figure label={figures.enrolled} icon={figures.icons.enrolled} tone={figures.tones.enrolled}>
          {course.enrolled}
        </Figure>
        <Figure label={figures.rating} icon={figures.icons.rating} tone={figures.tones.rating}>
          <RatingBadge rating={course.rating} reviews={null} className="text-sm [&>svg]:hidden" />
        </Figure>
        <Figure label={figures.reviews} icon={figures.icons.reviews} tone={figures.tones.reviews}>
          {course.reviews}
        </Figure>
        <Figure label={figures.lessons} icon={figures.icons.lessons} tone={figures.tones.lessons}>
          {course.lessonCount}
        </Figure>
      </dl>
    </section>
  );
}
