// Import shared pieces.
import PanelCard from '../member-shared/PanelCard';
// Import texts.
import { coachCoursesText } from '../../data/coach/courses';

// Group the lessons by week; the weeks are in ascending order and the lessons without a week form a last group.
function groupByWeek(lessons) {
  const weeks = new Map();
  const other = [];
  lessons.forEach((lesson) => {
    if (lesson.weekNumber === null) {
      other.push(lesson);
      return;
    }
    weeks.set(lesson.weekNumber, [...(weeks.get(lesson.weekNumber) ?? []), lesson]);
  });
  const groups = [...weeks.entries()].sort(([a], [b]) => a - b).map(([week, items]) => ({ key: `week-${week}`, week, items }));
  return other.length ? [...groups, { key: 'other', week: null, items: other }] : groups;
}

// Lessons of a course grouped by week; every week has a coloured heading and every lesson a card with its day, title, length, description and coloured links to the video and the PDF.
export default function CoachLessonList({ lessons }) {
  // Read the texts and the icons of the list.
  const { lessons: text } = coachCoursesText.detail;
  const { icons } = text;
  const groups = groupByWeek(lessons);

  // Render the card with its heading, the empty text or the groups.
  return (
    <PanelCard as="section" aria-label={text.title} className="flex flex-col gap-3">
      <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-dark">
        <icons.title aria-hidden="true" className="size-4" />
        {text.title}
      </h3>
      {groups.length === 0 ? (
        <p className="rounded-xl bg-alabaster/70 p-3 text-center text-[11px] text-muted">{text.empty}</p>
      ) : (
        groups.map((group) => (
          <section key={group.key} aria-label={group.week === null ? text.other : text.week(group.week)} className="flex flex-col gap-2">
            <h4 className="flex items-center gap-2 text-xs font-extrabold">
              <span className="rounded-full bg-charcoal px-2.5 py-0.5 text-[10.5px] text-gold">{group.week === null ? text.other : text.week(group.week)}</span>
              <span aria-hidden="true" className="h-px flex-1 bg-charcoal/10" />
            </h4>
            <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {group.items.map((lesson, index) => (
                <li key={lesson.id ?? `${group.key}-${index}`} className="flex flex-col gap-1.5 rounded-xl border-l-4 border-gold bg-alabaster/60 p-3 text-[11px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {lesson.dayNumber !== null && <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[10.5px] font-bold text-gold-dark">{text.day(lesson.dayNumber)}</span>}
                    {lesson.durationMinutes !== null && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10.5px] font-semibold text-muted">
                        <icons.time aria-hidden="true" className="size-3" />
                        {text.minutes(lesson.durationMinutes)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-extrabold leading-snug">{lesson.title}</p>
                  {lesson.description && <p className="text-muted">{lesson.description}</p>}
                  {(/^https:\/\//i.test(lesson.videoUrl ?? '') || /^https:\/\//i.test(lesson.pdfUrl ?? '')) && (
                    <div className="mt-0.5 flex flex-wrap gap-1.5">
                      {/^https:\/\//i.test(lesson.videoUrl ?? '') && (
                        <a href={lesson.videoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-7 items-center gap-1 rounded-lg bg-red-50 px-2.5 text-[11px] font-bold text-red-700 transition-colors hover:bg-red-100">
                          <icons.video aria-hidden="true" className="size-4" />
                          {text.videoLabel}
                        </a>
                      )}
                      {/^https:\/\//i.test(lesson.pdfUrl ?? '') && (
                        <a href={lesson.pdfUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-7 items-center gap-1 rounded-lg bg-sky-50 px-2.5 text-[11px] font-bold text-sky-700 transition-colors hover:bg-sky-100">
                          <icons.pdf aria-hidden="true" className="size-4" />
                          {text.pdfLabel}
                        </a>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </PanelCard>
  );
}
