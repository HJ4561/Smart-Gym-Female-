// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import FormAlert from '../ui/FormAlert';
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
import TimeWindowRow from '../admin-shared/TimeWindowRow';
// Import texts and helpers.
import { adminTrainerHoursText } from '../../data/admin/trainerHours';
import { applyFirstDayToAll, buildHoursDraft, getDayHours, parseHoursDraft } from '../../utils/buildWeekWindows';
import { cn } from '../../utils/cn';

// Editor dialog of a trainer card: the rate, the two switches, a row of seven day buttons and the windows of the chosen day; the checks run before any request is sent.
export default function HoursEditor({ trainer, busy, error, fieldErrors, onSave, onCancel }) {
  // Read the texts and the icon of the editor.
  const { editor, days } = adminTrainerHoursText;
  const { addIcon: AddIcon } = editor;
  // Text draft of the fields and the message of the local checks.
  const [draft, setDraft] = useState(() => buildHoursDraft(trainer));
  const [localError, setLocalError] = useState({ field: '', text: '' });
  // Day whose windows are shown; it starts on the first day that has windows.
  const [activeDay, setActiveDay] = useState(() => Math.max(0, buildHoursDraft(trainer).week.findIndex((day) => day.windows.length > 0)));

  // Replace the week of the draft.
  const setWeek = (week) => setDraft((current) => ({ ...current, week }));
  // Change the windows of one day.
  const setDayWindows = (dayIndex, windows) => setWeek(draft.week.map((day, index) => (index === dayIndex ? { windows } : day)));
  // Change one field of one window.
  const changeWindow = (dayIndex, windowIndex, field, value) => setDayWindows(dayIndex, draft.week[dayIndex].windows.map((window, index) => (index === windowIndex ? { ...window, [field]: value } : window)));

  // Messages of the backend: the rate has its own message and everything else joins one sentence.
  const rateError = (localError.field === 'rate' ? localError.text : '') || fieldErrors.hourly_rate || '';
  const otherBackend = Object.entries(fieldErrors)
    .filter(([key]) => key !== 'hourly_rate')
    .map(([, message]) => message)
    .filter(Boolean)
    .join(' ');
  const weekError = (localError.field === 'week' ? localError.text : '') || error || otherBackend;

  // Check the draft and hand the values over only when everything is valid; a message about a day opens that day.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parseHoursDraft(draft);
    if (result.error) {
      setLocalError({ field: result.field, text: result.error });
      const brokenDay = days.findIndex((day) => result.error.startsWith(day.long));
      if (brokenDay !== -1) setActiveDay(brokenDay);
      return;
    }
    setLocalError({ field: '', text: '' });
    onSave(trainer, result.values);
  };

  // Short summary under the name of a day button: its hours, or the word for a day off.
  const summaryOf = (day) => (day.windows.length === 0 ? editor.dayOffShort : `${getDayHours(day) || '–'} ${editor.hoursSuffix}`);
  const current = draft.week[activeDay];

  // Render the dialog with the rate, the switches, the day buttons, the windows of the chosen day and the buttons.
  return (
    <Modal title={editor.title} description={trainer.name} size="md" onClose={onCancel} locked={busy}>
      <form onSubmit={handleSubmit} noValidate aria-label={`${editor.title}: ${trainer.name}`} className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
          <AdminField id={`hours-rate-${trainer.id}`} rule={{ kind: 'money', maxLength: 9, max: editor.maxRate }} label={editor.rate} required error={rateError} className="w-36">
            <input type="text" inputMode="decimal" value={draft.rate} onChange={(event) => setDraft((state) => ({ ...state, rate: event.target.value }))} disabled={busy} className={adminControlClass} />
          </AdminField>
          <label className="flex items-center gap-2 pb-1.5 text-xs font-semibold">
            <input type="checkbox" checked={draft.accepting} onChange={(event) => setDraft((state) => ({ ...state, accepting: event.target.checked }))} disabled={busy} className="size-4 accent-gold" />
            {editor.accepting}
          </label>
          <label className="flex items-center gap-2 pb-1.5 text-xs font-semibold">
            <input type="checkbox" checked={draft.offers1on1} onChange={(event) => setDraft((state) => ({ ...state, offers1on1: event.target.checked }))} disabled={busy} className="size-4 accent-gold" />
            {editor.offers1on1}
          </label>
        </div>

        {/* The seven days in one row; the chosen day shows its windows below. */}
        <div role="group" aria-label={editor.daysLabel} className="grid grid-cols-7 gap-1">
          {draft.week.map((day, dayIndex) => (
            <button
              key={days[dayIndex].long}
              type="button"
              aria-pressed={dayIndex === activeDay}
              aria-label={days[dayIndex].long}
              onClick={() => setActiveDay(dayIndex)}
              className={cn(
                'flex min-w-0 flex-col items-center rounded-lg px-0.5 py-1.5 text-center transition-colors',
                dayIndex === activeDay ? 'bg-gold text-charcoal' : day.windows.length === 0 ? 'bg-charcoal/5 text-muted hover:bg-gold-soft' : 'bg-gold-soft/80 hover:bg-gold/60',
              )}
            >
              <span className="text-[9px] font-bold uppercase tracking-wider">{days[dayIndex].short}</span>
              <span className="text-[10px] font-semibold leading-tight">{summaryOf(day)}</span>
            </button>
          ))}
        </div>

        <div key={activeDay} role="group" aria-label={days[activeDay].long} className="flex flex-col gap-2 rounded-lg bg-alabaster/60 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold">{days[activeDay].long}</p>
            {current.windows.length < editor.maxWindows && (
              <Button type="button" variant="soft" size="xs" disabled={busy} onClick={() => setDayWindows(activeDay, [...current.windows, { start: '', end: '' }])} aria-label={`${editor.addWindow} ${days[activeDay].long}`} icon={<AddIcon aria-hidden="true" className="size-3.5" />}>
                {editor.addWindow}
              </Button>
            )}
          </div>
          {current.windows.length === 0 && <p className="text-[11px] text-muted">{editor.dayOff}</p>}
          {current.windows.map((window, windowIndex) => (
            <TimeWindowRow
              key={windowIndex}
              dayLabel={days[activeDay].long}
              windowNumber={windowIndex + 1}
              window={window}
              disabled={busy}
              startLabel={editor.start}
              endLabel={editor.end}
              removeLabel={editor.removeWindow}
              onChange={(field, value) => changeWindow(activeDay, windowIndex, field, value)}
              onRemove={() => setDayWindows(activeDay, current.windows.filter((_, index) => index !== windowIndex))}
            />
          ))}
        </div>

        <FormAlert status={weekError ? 'error' : 'idle'} message={weekError} />
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" size="sm" disabled={busy}>
            {busy ? editor.saving : editor.save}
          </Button>
          <Button type="button" variant="soft" size="sm" disabled={busy} onClick={() => setWeek(applyFirstDayToAll(draft.week))}>
            {editor.applyToAll}
          </Button>
          <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
            {editor.cancel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
