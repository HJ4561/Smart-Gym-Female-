// Import shared pieces.
import Button from '../ui/Button';
import TimeWindowRow from '../admin-shared/TimeWindowRow';
// Import texts.
import { coachHoursText } from '../../data/coach/hours';

// One day of the weekly hours as a single compact row: the name of the day, its windows side by side, the add button (hidden at the maximum) and the error of the day.
// On phones the name sits above the windows; from the small breakpoint it forms a fixed column on the left.
export default function CoachDayBlock({ dayIndex, day, error, disabled, onChangeWindow, onRemoveWindow, onAddWindow }) {
  // Read the name of the day and the labels of the editor.
  const dayName = coachHoursText.days[dayIndex].long;
  const { dayOff, addWindow, addIcon: AddIcon, removeWindow, start, end, maxWindows } = coachHoursText.editor;
  const hasWindows = day.windows.length > 0;

  // Render the name of the day and its windows.
  return (
    <li className="flex flex-col gap-1 rounded-lg bg-alabaster/60 px-2.5 py-1.5 sm:flex-row sm:items-start sm:gap-3">
      <p className="text-xs font-bold sm:w-24 sm:shrink-0 sm:pt-1.5">{dayName}</p>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {!hasWindows && <span className="text-[11px] text-muted">{dayOff}</span>}
          {day.windows.map((window, windowIndex) => (
            <TimeWindowRow
              key={windowIndex}
              compact
              dayLabel={dayName}
              windowNumber={windowIndex + 1}
              window={window}
              disabled={disabled}
              startLabel={start}
              endLabel={end}
              removeLabel={removeWindow}
              onChange={(field, value) => onChangeWindow(dayIndex, windowIndex, field, value)}
              onRemove={() => onRemoveWindow(dayIndex, windowIndex)}
            />
          ))}
          {day.windows.length < maxWindows && (
            <Button type="button" variant="soft" size="xs" disabled={disabled} onClick={() => onAddWindow(dayIndex)} aria-label={`${addWindow} ${dayName}`} icon={<AddIcon aria-hidden="true" className="size-3.5" />}>
              {addWindow}
            </Button>
          )}
        </div>
        {error && (
          <p role="alert" className="text-[11px] font-medium text-red-600">
            {error}
          </p>
        )}
      </div>
    </li>
  );
}
