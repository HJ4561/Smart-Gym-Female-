// Import shared pieces.
import Button from '../ui/Button';
import CoachClassPostItem from './CoachClassPostItem';
// Import texts and helpers.
import { coachClassesText } from '../../data/coach/classes';
import { formatClassDay } from '../../utils/buildCoachClassModel';

// The dates of a class (the next ones or the past ones): the day and time, the drop-ins of a paid class, the posts sent for that day and a button that sends something for it.
// Past dates only list what happened, because nothing can be sent for a day that has gone.
export default function CoachClassDates({ model, scope, remove, onSend }) {
  // Read the texts of the dates.
  const { panel, row } = coachClassesText;
  const { item, dates } = model;

  // A class without dates shows a quiet line.
  if (dates.length === 0) return <p className="rounded-xl bg-white p-3 text-center text-[11px] text-muted">{row.noDate[scope]}</p>;

  // Render one block per date.
  return (
    <ul className="flex flex-col gap-1.5">
      {dates.map((entry) => {
        const day = formatClassDay(entry.date, item.startTime);
        return (
          <li key={entry.date} className="flex flex-col gap-1.5 rounded-xl bg-white/80 p-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="min-w-0 flex-1 font-extrabold">
                {day}
                {item.isPaid && <span className="ml-2 font-semibold text-gold-dark">{panel.dropIns(entry.dropIns)}</span>}
              </p>
              {scope === 'upcoming' && (
                <Button type="button" size="xs" variant="soft" aria-label={panel.sendForDateLabel(day)} onClick={() => onSend(item.id, entry.date)}>
                  {panel.sendForDate}
                </Button>
              )}
            </div>
            {entry.posts.length > 0 && (
              <ul className="flex flex-col gap-1">
                {entry.posts.map((post) => (
                  <CoachClassPostItem key={post.id} classId={item.id} post={post} remove={remove} />
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}
