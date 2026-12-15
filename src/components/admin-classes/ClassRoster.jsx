// Import React state.
import { useState } from 'react';
// Import shared pieces.
import AsyncState from '../ui/AsyncState';
import Modal from '../ui/Modal';
import ConfirmStep from '../admin-shared/ConfirmStep';
import InitialsBadge from '../admin-shared/InitialsBadge';
// Import the API calls, the hooks, the texts and the helpers.
import { getAdminClassRoster, removeAdminClassMember } from '../../api/adminClasses.api';
import { useAdminMutation } from '../../hooks/useAdminMutation';
import { useRefreshableResource } from '../../hooks/useRefreshableResource';
import { adminClassesText } from '../../data/admin/classes';
import { formatSessionMoment } from '../../utils/formatSessionMoment';
import { formatDate } from '../../utils/formatDate';
import { formatAdminPrice } from '../../utils/buildAdminClassModel';
import { t as tr } from '../../i18n/translate';

// Shared look of the remove button of a roster row.
const removeClass = 'rounded-full bg-white px-3 py-1 text-[11px] font-semibold transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50';

// One group of the roster (booked, waitlist or other) with its members; the waitlist shows the order of the list.
function RosterGroup({ title, count, entries, numbered = false, readOnly = false, removeId, removeBusy, removeError, onRemove, onConfirm, onCancel }) {
  // Read the texts of the roster.
  const { empty, removeLabel, position, removeStep } = adminClassesText.roster;
  return (
    <section aria-label={title} className="flex flex-col gap-1.5">
      <h3 className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
        {title} <span className="text-muted">({count})</span>
      </h3>
      {entries.length === 0 ? (
        <p className="rounded-xl bg-alabaster/70 p-3 text-center text-[11px] text-muted">{empty}</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {entries.map((entry, index) => (
            <li key={entry.id} className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[11px]">
              <div className="flex flex-wrap items-center gap-2.5">
                <InitialsBadge name={entry.name} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold">
                    {numbered && <span className="mr-1 text-muted">{position(index)}</span>}
                    {entry.name}
                  </p>
                  <p className="break-all text-muted">{entry.email}</p>
                </div>
                {entry.since && <p className="text-muted">{formatSessionMoment(entry.since)}</p>}
                {!readOnly && (
                  <button type="button" disabled={removeBusy} onClick={() => onRemove(entry)} aria-label={`${removeLabel} ${entry.name}`} className={removeClass}>
                    {removeLabel}
                  </button>
                )}
              </div>
              {removeId === entry.id && <ConfirmStep question={removeStep.question(entry.name)} confirmLabel={removeStep.confirm} busy={removeBusy} error={removeError} onConfirm={() => onConfirm(entry)} onCancel={onCancel} />}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// Prices, dates and the whole-class offer of a paid class, shown above the members.
function PaidSummary({ item }) {
  // Read the texts of the prices and the offer.
  const { paid } = adminClassesText;
  const session = formatAdminPrice(item.pricePerSession);
  const whole = formatAdminPrice(item.fullPrice);
  const offer = item.fullOffer;
  return (
    <div className="flex flex-col gap-0.5 text-[11px] text-muted">
      {session && <p>{paid.rosterPrices(session, whole)}</p>}
      {item.endsOn && <p>{paid.rosterDates(item.startsOn ? formatDate(item.startsOn) : '', formatDate(item.endsOn))}</p>}
      {offer && offer.sessions !== null && offer.until && <p className="font-semibold text-gold-dark">{paid.rosterOffer(offer.sessions, formatDate(offer.until))}</p>}
    </div>
  );
}

// Members of one class: the booked and waitlisted members and a remove button that asks first.
// The roster loads once when the content appears; a failed load shows an error line with a retry button.
// "embedded" adds a small heading with the counts, for the roster that sits inside the form of a class; "readOnly" removes the remove buttons.
export function RosterContent({ item, embedded = false, readOnly = false, onChanged }) {
  // Read the texts of the roster.
  const { roster: text, paid } = adminClassesText;
  // Load the roster; a quiet reload follows every removal.
  const resource = useRefreshableResource(getAdminClassRoster, { id: item.id });
  // The member who is waiting for the remove question, and the mutation that sends the removal.
  const [removeId, setRemoveId] = useState(null);
  const mutation = useAdminMutation();

  // Open the remove question of one member after forgetting an older refusal.
  const requestRemove = (entry) => {
    mutation.reset();
    setRemoveId(entry.id);
  };
  // Close the remove question.
  const cancelRemove = () => {
    mutation.reset();
    setRemoveId(null);
  };
  // Remove the member once; a refusal stays inside the roster and the member stays on the list.
  const confirmRemove = async (entry) => {
    const result = await mutation.run(() => removeAdminClassMember({ classId: item.id, enrollmentId: entry.id }));
    if (!result.ok) return;
    setRemoveId(null);
    resource.refresh();
    onChanged(result.value);
  };

  // The refusal sentence: the sentence of the backend or the messages of its fields.
  const refusal = mutation.error || Object.values(mutation.fieldErrors).filter(Boolean).join(' ');
  const data = resource.data;
  // The class of the answer is the freshest copy; the class that was opened is the fallback.
  const current = data?.item ?? item;
  const groupProps = { readOnly, removeId, removeBusy: mutation.busy, removeError: refusal, onRemove: requestRemove, onConfirm: confirmRemove, onCancel: cancelRemove };

  // Render the optional heading, the prices of a paid class and the lists.
  return (
    <section aria-label={text.title(item)} className="flex flex-col gap-3">
      {embedded && (
        <h3 className="text-[11px] font-extrabold uppercase tracking-wider">
          {text.sectionTitle}
          {data && <span className="font-bold text-muted"> ({text.sectionCount(data.booked.length, data.waitlist.length)})</span>}
        </h3>
      )}
      {current.isPaid && <PaidSummary item={current} />}
      <AsyncState loading={resource.loading} error={resource.error} onRetry={resource.reload} loadingLabel={text.loadingLabel} errorMessage={text.errorMessage}>
        {data && (
          <div className="flex flex-col gap-3">
            <RosterGroup title={text.booked} count={text.countOf(data.booked.length, current.capacity)} entries={data.booked} {...groupProps} />
            <RosterGroup title={text.waitlist} count={String(data.waitlist.length)} entries={data.waitlist} numbered {...groupProps} />
            {data.other.length > 0 && <RosterGroup title={text.other} count={String(data.other.length)} entries={data.other} {...groupProps} />}
            {data.paidSessions.length > 0 && (
              <section aria-label={paid.sessionsTitle} className="flex flex-col gap-1.5">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{paid.sessionsTitle}</h3>
                <ul className="flex flex-col gap-1">
                  {data.paidSessions.map((session) => (
                    <li key={session.date} className="rounded-xl bg-alabaster/70 px-2.5 py-1.5 text-[11px]">
                      {paid.sessionRow(formatDate(session.date), session.count)}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </AsyncState>
    </section>
  );
}

// Roster dialog of one class: its day and time in the heading and the members below.
export default function ClassRoster({ item, onClose, onChanged, readOnly = false }) {
  // Read the texts of the dialog.
  const { roster: text, schedule } = adminClassesText;
  const when = `${schedule.weekdaysLong[item.dayOfWeek] ?? ''}${item.startTime ? ` · ${item.startTime}` : ''}`;

  // Render the dialog around the roster.
  return (
    <Modal title={text.title(item)} description={when} onClose={onClose} size="md">
      <RosterContent item={item} readOnly={readOnly} onChanged={onChanged} />
    </Modal>
  );
}
