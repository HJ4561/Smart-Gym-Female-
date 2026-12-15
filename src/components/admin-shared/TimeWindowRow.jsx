// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import { adminControlClass } from './AdminField';
// Import the icon of the compact remove button and the class merging helper.
import { MdClose } from 'react-icons/md';
import { cn } from '../../utils/cn';
import { t as tr } from '../../i18n/translate';

// Message shown when only one of the two times is filled in.
const INCOMPLETE_MESSAGE = tr('Enter both a start time and an end time.');
// Message shown when the window ends at or before its start.
const ORDER_MESSAGE = tr('The end time must be after the start time.');

// Check one window; an empty window is valid because the owner of the form decides whether it may be left empty.
function checkWindow(start, end) {
  if (!start && !end) return '';
  if (!start || !end) return INCOMPLETE_MESSAGE;
  return end > start ? '' : ORDER_MESSAGE;
}

// One window of a weekly schedule: a start time, an end time and a remove button.
// The compact layout keeps the two times and a small icon-only remove button on one short line, so several windows fit next to each other.
// The message appears once the person has left the window with both times typed, and then follows every edit until the window is valid.
export default function TimeWindowRow({ dayLabel, windowNumber, window, disabled, startLabel, endLabel, removeLabel, compact = false, onChange, onRemove }) {
  // The window counts as touched once the person has finished with it.
  const [touched, setTouched] = useState(false);
  // Id of the message, so both inputs can point to it.
  const messageId = `${dayLabel}-${windowNumber}-window-error`.replace(/\s+/g, '-').toLowerCase();
  // The message of the current times; it stays hidden until the window was touched.
  const message = touched ? checkWindow(window.start, window.end) : '';

  // Leaving the end input finishes the window; leaving the start input finishes it only when the end time is already there.
  const handleBlur = (isEnd) => () => {
    if (isEnd || window.end) setTouched(true);
  };

  // Width of the time inputs: the compact layout narrows them to the size of a time such as 09:00 AM.
  const timeClass = compact ? cn(adminControlClass, 'w-[7.25rem] px-2') : `${adminControlClass} w-28`;

  // Render the two inputs, the remove button and the message of the window.
  return (
    <div className="flex flex-col gap-1">
      <div className={cn('flex items-center', compact ? 'gap-1' : 'flex-wrap gap-2')}>
        <input
          type="time"
          value={window.start}
          onChange={(event) => onChange('start', event.target.value)}
          onBlur={handleBlur(false)}
          disabled={disabled}
          aria-label={tr(`${dayLabel} window ${windowNumber} ${startLabel}`)}
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={timeClass}
        />
        <span aria-hidden="true">-</span>
        <input
          type="time"
          value={window.end}
          onChange={(event) => onChange('end', event.target.value)}
          onBlur={handleBlur(true)}
          disabled={disabled}
          aria-label={tr(`${dayLabel} window ${windowNumber} ${endLabel}`)}
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={timeClass}
        />
        {compact ? (
          <button
            type="button"
            disabled={disabled}
            onClick={onRemove}
            title={removeLabel}
            aria-label={`${removeLabel} ${windowNumber} ${dayLabel}`}
            className="grid size-7 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-white hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <MdClose aria-hidden="true" className="size-4" />
          </button>
        ) : (
          <Button type="button" variant="light" size="xs" disabled={disabled} onClick={onRemove} aria-label={`${removeLabel} ${windowNumber} ${dayLabel}`}>
            {removeLabel}
          </Button>
        )}
      </div>
      {message && (
        <p id={messageId} role="alert" className="text-[11px] font-medium text-red-600">
          {message}
        </p>
      )}
    </div>
  );
}
