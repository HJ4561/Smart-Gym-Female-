// Import shared pieces.
import FilterChip from '../ui/FilterChip';
// Import texts and the helper that reads the current weekday on the gym clock.
import { classesText } from '../../data/member/classes';
import { getGymWeekdayIndex } from '../../utils/buildClassesModel';

// Seven day chips with the number of classes of each day; they scroll sideways on narrow screens.
// The chip of the current weekday carries a small "Today" marker.
export default function ClassDayTabs({ days, counts, selected, onSelect }) {
  // The weekday of today on the clock of the gym.
  const todayIndex = getGymWeekdayIndex();

  // Render one chip per day; the active one is exposed through aria-pressed and keeps the active gold fill.
  return (
    <div role="group" aria-label={classesText.dayGroupLabel} className="scrollbar-none flex gap-1 overflow-x-auto">
      {days.map((day, index) => (
        <FilterChip key={day} active={selected === index} onClick={() => onSelect(index)} className={selected === index ? 'px-2.5 py-1 text-[11px]' : 'bg-white px-2.5 py-1 text-[11px]'}>
          {day} ({counts[index] ?? 0})
          {index === todayIndex && <span className="font-bold uppercase tracking-wide"> · {classesText.todayLabel}</span>}
        </FilterChip>
      ))}
    </div>
  );
}
