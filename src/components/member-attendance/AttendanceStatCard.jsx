// Import the texts.
import { attendanceText } from '../../data/member/attendance';

// Tell whether a value has nothing to show.
const isEmpty = (value) => value === '' || value === null || value === undefined;

// Compact summary card of the attendance page: an icon badge, a label with its title, the value and a free area for extra content.
// The card measures its own width, so narrow cards stack the icon above the text without cutting any text.
export default function AttendanceStatCard({ label, title, icon: Icon, value, unit, children }) {
  // A dash is shown instead of an empty value.
  const shown = isEmpty(value) ? attendanceText.stats.emptyValue : value;

  // Render the icon, the label rows, the value and the extra content.
  return (
    <article className="@container h-full min-h-[4.75rem] min-w-0 rounded-xl border-l-[3px] border-gold/60 bg-white p-2.5 shadow-card transition-shadow duration-200 hover:shadow-card-hover">
      <div className="flex h-full flex-col gap-1.5 @[9rem]:flex-row @[9rem]:items-center @[9rem]:gap-2.5">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-cream text-base text-gold-dark @[9rem]:size-9 @[9rem]:text-lg">
          <Icon />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-[9px] font-bold uppercase leading-tight tracking-wider text-gold-dark">{label}</p>
          <p className="text-[10px] leading-tight text-muted">{title}</p>
          <p className="flex flex-wrap items-baseline gap-x-1">
            <span className="text-base font-extrabold uppercase leading-tight @[9rem]:text-lg">{shown}</span>
            {unit && !isEmpty(value) && <span className="text-[10px] font-extrabold uppercase">{unit}</span>}
          </p>
          {children}
        </div>
      </div>
    </article>
  );
}
