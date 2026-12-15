// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
// Import texts.
import { classesText } from '../../data/member/classes';

// Number of letters of a day name that is shown on a chip, for example "Mon".
const SHORT_DAY_LENGTH = 3;

// Compact strip above the day chips that lists every class the member holds a place in, with its weekday and start time.
// The strip renders nothing while the member holds no class.
export default function MyClassesStrip({ items, days }) {
  // Read the texts of the strip.
  const { title, listLabel } = classesText.myClasses;

  // Nothing to show without a class.
  if (items.length === 0) return null;

  // Render the title and one small chip per class; the chips wrap onto new rows on narrow screens.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard as="section" aria-label={title} className="flex flex-col gap-2">
        <h2 className="text-[10px] font-bold uppercase tracking-wider text-muted">{title}</h2>
        <ul aria-label={listLabel} className="flex flex-wrap gap-1.5">
          {items.map((item) => (
            <li key={item.id} className="flex min-w-0 flex-col rounded-xl bg-alabaster px-2.5 py-1.5">
              <span className="truncate text-[11px] font-extrabold leading-snug">{item.name}</span>
              <span className="text-[10px] font-semibold text-muted">
                {(days[item.dayOfWeek] ?? '').slice(0, SHORT_DAY_LENGTH)} {item.startTime}
              </span>
            </li>
          ))}
        </ul>
      </PanelCard>
    </Reveal>
  );
}
