// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import ConfirmStep from '../admin-shared/ConfirmStep';
import InitialsBadge from '../admin-shared/InitialsBadge';
// Import texts and helpers.
import { coachSessionsText } from '../../data/coach/sessions';
import { cn } from '../../utils/cn';
import { formatSessionMoment } from '../../utils/formatSessionMoment';
import { formatMoney } from '../../utils/formatMoney';
import { humanizeCode } from '../../utils/humanizeCode';
import { isSessionStarted } from '../../utils/isSessionStarted';

// Shared look of the action buttons of a row; the colour of each button comes from its tone.
const buttonClass = 'inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

// Status pill of a session; a status that is not listed shows its readable text on a neutral pill.
function SessionStatus({ session }) {
  const status = coachSessionsText.statuses[session.status];
  if (status) return <StatusPill tone={status.tone}>{status.label}</StatusPill>;
  return session.status ? <StatusPill tone="neutral">{humanizeCode(session.status)}</StatusPill> : null;
}

// One 1-on-1 session of the coach as a card: a coloured edge for the status, the member with an avatar, the moment, the length and price, the focus and the notes, and coloured actions.
// A scheduled session shows Complete, No-show, Delay / move / edit and Cancel; Complete and No-show stay disabled until the start has passed, and Cancel asks a second question first.
export default function CoachSessionRow({ session, now, busy, confirming, cancelBusy, onComplete, onNoShow, onChange, onRequestCancel, onConfirmCancel, onDismissCancel }) {
  // Read the labels, the icons and the colours of the row.
  const { currency, minutesSuffix, completeLabel, noShowLabel, cancelLabel, changeLabel, markHint, movedFromPrefix, icons, buttonTones, accents, accentFallback } = coachSessionsText.row;
  const { moment: MomentIcon, duration: DurationIcon, amount: AmountIcon, focus: FocusIcon, complete: CompleteIcon, noShow: NoShowIcon, change: ChangeIcon, cancel: CancelIcon } = icons;
  // Build the pieces of the row.
  const moment = formatSessionMoment(session.scheduledAt);
  // Earlier time of a session that was moved; it stays hidden when it equals the current time.
  const previous = formatSessionMoment(session.rescheduledFrom);
  const movedFrom = previous && previous !== moment ? [`${movedFromPrefix} ${previous}`, session.changeNote].filter(Boolean).join(' · ') : '';
  const duration = session.durationMinutes === null ? '' : `${session.durationMinutes} ${minutesSuffix}`;
  const amount = session.amount === null ? '' : `${currency} ${formatMoney(session.amount)}`;
  const isScheduled = session.status === 'scheduled';
  const canMark = isScheduled && isSessionStarted(session, now);

  // Render the card; the cancel question appears under it while it is open.
  return (
    <li className={cn('flex flex-col gap-2.5 rounded-xl border-l-4 bg-white p-3 text-[11px] shadow-card transition-shadow hover:shadow-hero', accents[session.status] ?? accentFallback)}>
      <div className="flex items-start gap-2.5">
        <InitialsBadge name={session.memberName} className="size-9 bg-gold text-xs text-white" />
        <div className="min-w-0 flex-1">
          <p className="[overflow-wrap:anywhere]">
            <span className="text-xs font-extrabold">{session.memberName}</span> <span className="text-muted">{session.memberEmail}</span>
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {moment && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-2 py-0.5 font-bold">
                <MomentIcon aria-hidden="true" className="size-3.5 text-gold-dark" />
                {moment}
              </span>
            )}
            {duration && (
              <span className="inline-flex items-center gap-1 rounded-full bg-alabaster px-2 py-0.5 font-semibold">
                <DurationIcon aria-hidden="true" className="size-3.5 text-gold-dark" />
                {duration}
              </span>
            )}
            {amount && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">
                <AmountIcon aria-hidden="true" className="size-3.5" />
                {amount}
              </span>
            )}
          </div>
          {movedFrom && <p className="mt-1 text-[10.5px] font-semibold text-gold-deep">{movedFrom}</p>}
        </div>
        <SessionStatus session={session} />
      </div>
      {(session.focusArea || session.notes) && (
        <div className="flex flex-col gap-0.5 rounded-lg bg-alabaster/70 px-2.5 py-1.5">
          {session.focusArea && (
            <p className="flex items-start gap-1 font-semibold [overflow-wrap:anywhere]">
              <FocusIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-gold-dark" />
              {session.focusArea}
            </p>
          )}
          {session.notes && <p className="text-muted [overflow-wrap:anywhere]">{session.notes}</p>}
        </div>
      )}
      {isScheduled && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" disabled={busy || !canMark} title={canMark ? undefined : markHint} onClick={() => onComplete(session)} aria-label={`${completeLabel}: ${session.memberName}`} className={cn(buttonClass, buttonTones.complete)}>
            <CompleteIcon aria-hidden="true" className="size-4" />
            {completeLabel}
          </button>
          <button type="button" disabled={busy || !canMark} title={canMark ? undefined : markHint} onClick={() => onNoShow(session)} aria-label={`${noShowLabel}: ${session.memberName}`} className={cn(buttonClass, buttonTones.noShow)}>
            <NoShowIcon aria-hidden="true" className="size-4" />
            {noShowLabel}
          </button>
          <button type="button" disabled={busy} onClick={() => onChange(session)} aria-label={`${changeLabel}: ${session.memberName}`} className={cn(buttonClass, buttonTones.change)}>
            <ChangeIcon aria-hidden="true" className="size-4" />
            {changeLabel}
          </button>
          <button type="button" disabled={busy} onClick={() => onRequestCancel(session)} aria-label={`${cancelLabel}: ${session.memberName}`} className={cn(buttonClass, buttonTones.cancel)}>
            <CancelIcon aria-hidden="true" className="size-4" />
            {cancelLabel}
          </button>
        </div>
      )}
      {confirming && (
        <ConfirmStep
          question={coachSessionsText.cancelStep.question(session)}
          confirmLabel={coachSessionsText.cancelStep.confirm}
          cancelLabel={coachSessionsText.cancelStep.back}
          busy={cancelBusy}
          onConfirm={() => onConfirmCancel(session)}
          onCancel={onDismissCancel}
        />
      )}
    </li>
  );
}
