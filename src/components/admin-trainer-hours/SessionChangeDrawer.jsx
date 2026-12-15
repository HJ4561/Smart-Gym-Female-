// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import Drawer from '../ui/Drawer';
import FilterChip from '../ui/FilterChip';
import FormAlert from '../ui/FormAlert';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
import AdminTabs from '../admin-shared/AdminTabs';
// Import texts and helpers.
import { adminTrainerSessionsText } from '../../data/admin/trainerSessions';
import { buildChangeDraft, parseChangeDraft, splitGymMoment } from '../../utils/buildSessionChange';
import { formatSessionMoment } from '../../utils/formatSessionMoment';

// Id that links the submit button of the footer to the form of the drawer.
const FORM_ID = 'session-change-form';

// Side drawer of one booked session: delay it, move it or edit its details; the member is told about every change.
// The checks run before any request is sent; "showTrainer" adds the trainer to the line under the title, which the coach portal leaves out.
export default function SessionChangeDrawer({ session, busy, error, fieldErrors, onSave, onClose, showTrainer = true }) {
  // Read the texts of the drawer.
  const { change } = adminTrainerSessionsText;
  // Draft of the fields and the message of the local checks.
  const [draft, setDraft] = useState(() => buildChangeDraft(session));
  const [localError, setLocalError] = useState({ field: '', text: '' });

  // Change one field of the draft and forget the local message.
  const setField = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setLocalError({ field: '', text: '' });
  };

  // Message of one field: the local check first, then the refusal of the backend.
  const messageOf = (field, backendKeys) => (localError.field === field ? localError.text : '') || backendKeys.map((key) => fieldErrors[key]).find(Boolean) || '';
  // Messages of the backend that no field of the drawer shows join one sentence.
  const shownKeys = ['delay_minutes', 'duration_minutes', 'focus_area', 'notes', 'reason', 'scheduled_at'];
  const otherBackend = Object.entries(fieldErrors)
    .filter(([key]) => !shownKeys.includes(key))
    .map(([, message]) => message)
    .filter(Boolean)
    .join(' ');
  const alertMessage = error || otherBackend || messageOf('delay', ['delay_minutes']);

  // Check the draft and hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parseChangeDraft(draft, session);
    if (result.error) {
      setLocalError({ field: result.field, text: result.error });
      return;
    }
    setLocalError({ field: '', text: '' });
    onSave(session, result);
  };

  // Today on the clock of the gym; an earlier day cannot be picked for a move.
  const today = splitGymMoment(new Date().toISOString()).date;
  const description = [formatSessionMoment(session.scheduledAt), showTrainer && session.trainerName].filter(Boolean).join(' · ');

  // Render the drawer with the tabs, the fields of the chosen tab, the shared fields and the footer buttons.
  return (
    <Drawer
      title={session.memberName || change.formLabel}
      description={description}
      onClose={onClose}
      locked={busy}
      footer={(close) => (
        <>
          <Button type="button" variant="light" size="sm" disabled={busy} onClick={close}>
            {change.close}
          </Button>
          <Button type="submit" form={FORM_ID} size="sm" disabled={busy}>
            {busy ? change.saving : change.save}
          </Button>
        </>
      )}
    >
      <form id={FORM_ID} onSubmit={handleSubmit} noValidate aria-label={change.formLabel} className="flex flex-col gap-3">
        <AdminTabs tabs={change.tabs} active={draft.mode} onChange={(mode) => setField('mode', mode)} label={change.tabsLabel} />

        <div role="tabpanel" id={`${draft.mode}-panel`} aria-labelledby={`${draft.mode}-tab`} className="flex flex-col gap-2">
          {draft.mode === 'delay' && (
            <>
              <p id="session-delay-label" className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                {change.delayLabel}
              </p>
              <div role="group" aria-labelledby="session-delay-label" className="flex flex-wrap gap-1.5">
                {change.delayOptions.map((minutes) => (
                  <FilterChip key={minutes} active={draft.delay === minutes} onClick={() => setField('delay', minutes)}>
                    {minutes} {change.delayUnit}
                  </FilterChip>
                ))}
              </div>
            </>
          )}
          {draft.mode === 'move' && (
            <div className="grid grid-cols-2 gap-2.5">
              <AdminField id="session-move-date" label={change.dateLabel} required error={messageOf('moment', ['scheduled_at'])}>
                <input type="date" value={draft.date} min={today} onChange={(event) => setField('date', event.target.value)} disabled={busy} className={adminControlClass} />
              </AdminField>
              <AdminField id="session-move-time" label={change.timeLabel} required>
                <input type="time" value={draft.time} onChange={(event) => setField('time', event.target.value)} disabled={busy} className={adminControlClass} />
              </AdminField>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <AdminField id="session-length" rule={{ kind: 'integer', maxLength: 3 }} label={change.lengthLabel} required error={messageOf('duration', ['duration_minutes'])}>
            <input type="text" inputMode="numeric" value={draft.duration} onChange={(event) => setField('duration', event.target.value)} disabled={busy} className={adminControlClass} />
          </AdminField>
          <AdminField id="session-focus" rule={{ kind: 'text', maxLength: 100 }} label={change.focusLabel} error={messageOf('focus', ['focus_area'])}>
            <input type="text" value={draft.focus} onChange={(event) => setField('focus', event.target.value)} disabled={busy} className={adminControlClass} />
          </AdminField>
        </div>
        <AdminField id="session-notes" rule={{ kind: 'multiline', maxLength: 500 }} label={change.notesLabel} error={messageOf('notes', ['notes'])}>
          <textarea rows={3} value={draft.notes} onChange={(event) => setField('notes', event.target.value)} disabled={busy} className={adminTextareaClass} />
        </AdminField>
        <AdminField id="session-reason" rule={{ kind: 'text', maxLength: 200 }} label={change.reasonLabel} error={messageOf('reason', ['reason'])}>
          <input type="text" value={draft.reason} onChange={(event) => setField('reason', event.target.value)} placeholder={change.reasonPlaceholder} disabled={busy} className={adminControlClass} />
        </AdminField>

        <FormAlert status={alertMessage ? 'error' : 'idle'} message={alertMessage} />
      </form>
    </Drawer>
  );
}
