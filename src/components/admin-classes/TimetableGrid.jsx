// Import shared pieces.
import ClassTile from "./ClassTile";
// Import texts and helpers.
import { adminClassesText } from "../../data/admin/classes";
import { formatSlot } from "../../utils/formatSlot";
import { cn } from "../../utils/cn";
import { t as tr } from '../../i18n/translate';

// Empty cell that adds a class at its day and time.
function AddCell({ dayIndex, time, onAdd }) {
  const { schedule, tile } = adminClassesText;
  const weekday = schedule.weekdays[dayIndex];
  return (
    <button
      type="button"
      onClick={() => onAdd({ dayOfWeek: dayIndex, startTime: time })}
      aria-label={`${tile.addLabel} ${weekday}${time ? `, ${time}` : ""}`}
      title={schedule.emptyLabel}
      className="grid h-full min-h-20 w-full place-items-center rounded-2xl bg-cream/60 text-lg text-gold-dark/60 transition-colors hover:bg-gold-soft/60 hover:text-gold-dark print:bg-transparent print:text-transparent"
    >
      +
    </button>
  );
}

// Weekly grid for tablets and desktops: one row per start time and one column per day, Monday first. It scrolls sideways inside its own frame when the screen is narrow.
export default function TimetableGrid({ timetable }) {
  // Read the texts of the grid.
  const { slotLabel, gridLabel, weekdays, noTimeLabel } =
    adminClassesText.schedule;
  const { gridRows, cells, todayIndex, openAdd, openEdit, openRoster, readOnly } =
    timetable;

  // Render the header row and one row per start time.
  return (
    <div className="hidden overflow-x-auto md:block print:block print:overflow-visible">
      <div
        role="table"
        aria-label={gridLabel}
        className="grid min-w-195 grid-cols-[4.25rem_repeat(7,minmax(7.5rem,1fr))] gap-1.5"
      >
        <div
          role="columnheader"
          className="grid place-items-center rounded-full bg-alabaster py-2 text-[9px] font-bold uppercase tracking-wider text-gold-dark"
        >
          {slotLabel}
        </div>
        {weekdays.map((weekday, index) => (
          <div
            key={weekday}
            role="columnheader"
            className={cn(
              "flex flex-col items-center rounded-full py-2 leading-tight",
              index === todayIndex ? "bg-gold" : "bg-alabaster",
            )}
          >
            <span className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">
              {weekday}
            </span>
          </div>
        ))}
        {gridRows.map((time) => {
          const slot = time ? formatSlot(time) : null;
          return [
            <div
              key={`slot-${time || "none"}`}
              role="rowheader"
              className="grid place-items-center rounded-2xl bg-alabaster px-1 py-2 text-center leading-tight"
            >
              {slot ? (
                <>
                  <span className="text-xs font-extrabold">{slot.clock}</span>
                  <span className="text-[9px] font-bold uppercase text-muted">
                    {slot.period}
                  </span>
                </>
              ) : (
                <span className="text-[9px] font-bold uppercase text-muted">
                  {noTimeLabel}
                </span>
              )}
            </div>,
            ...weekdays.map((weekday, index) => {
              const items = cells.get(`${index}-${time}`) ?? [];
              return (
                <div
                  key={`${index}-${time || "none"}`}
                  role="cell"
                  className="flex flex-col gap-1"
                >
                  {items.length === 0 ? (
                    readOnly ? (
                      <div aria-hidden="true" className="h-full min-h-20 rounded-2xl bg-cream/40 print:bg-transparent" />
                    ) : (
                      <AddCell dayIndex={index} time={time} onAdd={openAdd} />
                    )
                  ) : (
                    items.map((item) => (
                      <ClassTile
                        key={item.id}
                        item={item}
                        onEdit={readOnly ? undefined : openEdit}
                        onRoster={openRoster}
                      />
                    ))
                  )}
                </div>
              );
            }),
          ];
        })}
      </div>
    </div>
  );
}
