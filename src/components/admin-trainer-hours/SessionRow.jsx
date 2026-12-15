// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import RowActionsMenu from '../admin-shared/RowActionsMenu';
// Import texts and helpers.
import { adminTrainerSessionsText } from '../../data/admin/trainerSessions';
import { formatSessionMoment } from '../../utils/formatSessionMoment';
import { formatMoney } from '../../utils/formatMoney';
import { humanizeCode } from '../../utils/humanizeCode';
// Import the shared table styles.
import { tableRowClass } from '../../constants/tableStyles';


// Status pill of a session; a status that is not listed shows its readable text on a neutral pill.
function SessionStatus({ session }) {
  const status = adminTrainerSessionsText.statuses[session.status];
  if (status) return <StatusPill tone={status.tone}>{status.label}</StatusPill>;
  return session.status ? <StatusPill tone="neutral">{humanizeCode(session.status)}</StatusPill> : null;
}

// Three-dot menu with the complete, no show, change and cancel actions; only a scheduled session has actions.
function SessionActions({ session, busy, onComplete, onNoShow, onChange, onCancel }) {
  // Read the labels and icons of the actions.
  const { completeLabel, completeIcon, noShowLabel, noShowIcon, changeLabel, changeIcon, cancelLabel, cancelIcon } = adminTrainerSessionsText.table;
  if (session.status !== 'scheduled') return null;
  const items = [
    { key: 'complete', ariaLabel: `${completeLabel}: ${session.memberName}`, label: completeLabel, icon: completeIcon, onSelect: () => onComplete(session) },
    { key: 'no-show', ariaLabel: `${noShowLabel}: ${session.memberName}`, label: noShowLabel, icon: noShowIcon, onSelect: () => onNoShow(session) },
    { key: 'change', ariaLabel: `${changeLabel}: ${session.memberName}`, label: changeLabel, icon: changeIcon, onSelect: () => onChange(session) },
    { key: 'cancel', ariaLabel: `${cancelLabel}: ${session.memberName}`, label: cancelLabel, icon: cancelIcon, danger: true, onSelect: () => onCancel(session) },
  ];
  return (
    <div className="flex justify-end">
      <RowActionsMenu name={session.memberName} items={items} busy={busy} />
    </div>
  );
}

// One booked session, rendered as a table row on tablets and desktops and as a card on phones; "confirmSlot" holds the open cancel question.
export default function SessionRow({ session, variant, busy, onComplete, onNoShow, onChange, onCancel, confirmSlot }) {
  // Read the shared texts and the number of table columns.
  const { currency, minutesSuffix, movedFromPrefix, columns } = adminTrainerSessionsText.table;
  const moment = formatSessionMoment(session.scheduledAt);
  // Earlier time of a session that was moved; it stays hidden when it equals the current time.
  const previous = formatSessionMoment(session.rescheduledFrom);
  const movedFrom = previous && previous !== moment ? [`${movedFromPrefix} ${previous}`, session.changeNote].filter(Boolean).join(' · ') : '';
  const duration = session.durationMinutes === null ? '' : `${session.durationMinutes} ${minutesSuffix}`;
  const amount = session.amount === null ? '' : `${currency} ${formatMoney(session.amount)}`;
  const actions = <SessionActions session={session} busy={busy} onComplete={onComplete} onNoShow={onNoShow} onChange={onChange} onCancel={onCancel} />;

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10.5px] font-bold">{moment}</p>
            {duration && <p className="text-muted">{duration}</p>}
            {movedFrom && <p className="text-muted">{movedFrom}</p>}
          </div>
          <SessionStatus session={session} />
        </div>
        <p>
          <span className="font-bold">{session.memberName}</span> <span className="break-all text-muted">{session.memberEmail}</span>
        </p>
        <p className="text-muted">{[session.trainerName, session.focusArea].filter(Boolean).join(' · ')}</p>
        {session.notes && <p className="truncate text-muted">{session.notes}</p>}
        {amount && <p className="font-semibold">{amount}</p>}
        {actions}
        {confirmSlot}
      </li>
    );
  }

  // Render a table row for larger screens, followed by a row for the cancel question when it is open.
  return (
    <>
      <tr className={tableRowClass}>
        <td className="whitespace-nowrap py-1.5 pl-3 pr-2">
          <p className="font-bold">{moment}</p>
          {duration && <p className="text-[10px] text-muted">{duration}</p>}
          {movedFrom && <p className="text-[10px] text-muted">{movedFrom}</p>}
        </td>
        <td className="px-2 py-1.5">{session.trainerName}</td>
        <td className="px-2 py-1.5">
          <p className="font-bold">{session.memberName}</p>
          <p className="break-all text-[10px] text-muted">{session.memberEmail}</p>
        </td>
        <td className="max-w-40 px-2 py-1.5">
          <p>{session.focusArea}</p>
          {session.notes && <p className="truncate text-[10px] text-muted">{session.notes}</p>}
        </td>
        <td className="whitespace-nowrap px-2 py-1.5 font-semibold">{amount}</td>
        <td className="px-2 py-1.5">
          <SessionStatus session={session} />
        </td>
        <td className="py-1.5 pl-2 pr-3">{actions}</td>
      </tr>
      {confirmSlot && (
        <tr>
          <td colSpan={columns.length} className="px-3 pb-2">
            {confirmSlot}
          </td>
        </tr>
      )}
    </>
  );
}
