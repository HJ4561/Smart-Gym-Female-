// Import the class merging helper.
import { cn } from "../../utils/cn";

// Formatter that reads the weekday of a calendar date; the date is built in UTC so the weekday never depends on the time zone of the device.
const weekdayFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  timeZone: "UTC",
});

// Read a YYYY-MM-DD text into its short weekday name, the day of the month and the weekday number counted from Monday as 0.
function readDay(text) {
  const [year, month, day] = text.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return {
    weekday: weekdayFormatter.format(date),
    day,
    weekdayIndex: (date.getUTCDay() + 6) % 7,
  };
}

// Row of day chips that scrolls sideways; it behaves as a radio group. A day on which the coach does not work is dimmed and cannot be chosen.
export default function DayPicker({
  days,
  value,
  onChange,
  workingWeekdays,
  label,
}) {
  // Render one chip per day.
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="scrollbar-none flex gap-1.5 overflow-x-auto pb-1"
    >
      {days.map((text) => {
        const { weekday, day, weekdayIndex } = readDay(text);
        const chosen = text === value;
        // Without a known working week every day can be chosen.
        const unavailable =
          workingWeekdays.length > 0 && !workingWeekdays.includes(weekdayIndex);
        return (
          <button
            key={text}
            type="button"
            role="radio"
            aria-checked={chosen}
            aria-label={`${weekday} ${day}`}
            disabled={unavailable}
            onClick={() => onChange(text)}
            className={cn(
              "flex w-14 shrink-0 flex-col items-center rounded-lg py-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors disabled:cursor-not-allowed disabled:opacity-40",
              chosen
                ? "bg-gold text-charcoal shadow-gold"
                : "bg-gold-soft text-charcoal/80 hover:bg-gold/60",
            )}
          >
            <span>{weekday}</span>
            <span className="text-base font-extrabold leading-tight tracking-normal">
              {day}
            </span>
          </button>
        );
      })}
    </div>
  );
}
