// Import shared pieces.
import ClassTile from "./ClassTile";
// Import texts and helpers.
import { adminClassesText } from "../../data/admin/classes";
import { formatSlot } from "../../utils/formatSlot";
import { cn } from "../../utils/cn";

// Phone layout of the schedule: a row of day chips and the start times of the chosen day as a list.
export default function DayAgenda({ timetable }) {
  // Read the texts of the agenda.
  const { daysLabel, emptyDay, weekdays, noTimeLabel } =
    adminClassesText.schedule;
  const { tile } = adminClassesText;
  const {
    gridRows,
    cells,
    dayIndex,
    setDayIndex,
    openAdd,
    openEdit,
    openRoster,
    readOnly,
  } = timetable;
  // Start times that have at least one class on the chosen day.
  const filled = gridRows.filter(
    (time) => (cells.get(`${dayIndex}-${time}`) ?? []).length > 0,
  );

  // Render the day chips, then the classes of the chosen day.
  return (
    <div className="flex flex-col gap-2 md:hidden print:hidden">
      <div
        role="group"
        aria-label={daysLabel}
        className="scrollbar-none -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0.5"
      >
        {weekdays.map((weekday, index) => (
          <button
            key={weekday}
            type="button"
            aria-pressed={index === dayIndex}
            onClick={() => setDayIndex(index)}
            className={cn(
              "flex shrink-0 flex-col items-center rounded-2xl px-3 py-2 leading-tight transition-colors",
              index === dayIndex ? "bg-gold" : "bg-alabaster",
            )}
          >
            <span className="text-[9px] font-bold uppercase tracking-wider text-gold-deep">
              {weekday}
            </span>
          </button>
        ))}
      </div>

      {filled.length === 0 ? (
        <p className="rounded-xl bg-alabaster/70 p-4 text-center text-[11px] text-muted">
          {emptyDay}
        </p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {filled.map((time) => {
            const slot = time ? formatSlot(time) : null;
            return (
              <li key={time || "none"} className="flex items-stretch gap-2">
                <div className="grid w-14 shrink-0 place-items-center rounded-2xl bg-alabaster px-1 text-center leading-tight">
                  {slot ? (
                    <>
                      <span className="text-xs font-extrabold">
                        {slot.clock}
                      </span>
                      <span className="text-[9px] font-bold uppercase text-muted">
                        {slot.period}
                      </span>
                    </>
                  ) : (
                    <span className="text-[9px] font-bold uppercase text-muted">
                      {noTimeLabel}
                    </span>
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  {cells.get(`${dayIndex}-${time}`).map((item) => (
                    <ClassTile
                      key={item.id}
                      item={item}
                      onEdit={readOnly ? undefined : openEdit}
                      onRoster={openRoster}
                    />
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {!readOnly && (
        <button
          type="button"
          onClick={() => openAdd({ dayOfWeek: dayIndex, startTime: "" })}
          className="rounded-full bg-alabaster py-2 text-[11px] font-bold text-gold-deep transition-colors hover:bg-gold-soft"
        >
          + {tile.addLabel} {weekdays[dayIndex]}
        </button>
      )}
    </div>
  );
}
