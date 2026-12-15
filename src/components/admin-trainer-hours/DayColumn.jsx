// Import texts and helpers.
import { adminTrainerHoursText } from '../../data/admin/trainerHours';
import { getDayHours } from '../../utils/buildWeekWindows';
import { cn } from '../../utils/cn';

// One day of a trainer as a small chip: the short day name, one line per window and the hours of the day, or the word for a day off.
export default function DayColumn({ heading, day }) {
  // Read the texts of the day.
  const { card } = adminTrainerHoursText;
  const isOff = day.windows.length === 0;

  // Render the chip; a day off is dimmed so the working days stand out.
  return (
    <li className={cn('flex min-w-0 flex-col items-center justify-center gap-px rounded-lg px-1 py-1.5 text-center', isOff ? 'bg-charcoal/5' : 'bg-gold-soft/80')}>
      <span className="text-[9px] font-bold uppercase leading-tight tracking-wider text-gold-deep">{heading}</span>
      {isOff ? (
        <span className="text-[10px] font-semibold uppercase leading-tight text-muted">{card.dayOffShort}</span>
      ) : (
        <>
          {day.windows.map((window) => (
            <span key={`${window.start}-${window.end}`} className="whitespace-nowrap text-[10.5px] font-extrabold leading-tight">
              {window.start}–{window.end}
            </span>
          ))}
          <span className="text-[9px] leading-tight text-muted">
            {getDayHours(day)} {card.hoursSuffix}
          </span>
        </>
      )}
    </li>
  );
}
