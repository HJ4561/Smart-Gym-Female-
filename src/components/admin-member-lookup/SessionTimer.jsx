// Import shared pieces and the hook.
import Button from '../ui/Button';
import { useCheckInClock } from '../../hooks/useCheckInClock';
// Import texts and helpers.
import { adminMemberLookupText } from '../../data/admin/memberLookup';
import { formatGymClock } from '../../utils/formatSessionTime';
import { formatDurationMinutes, formatSessionClock } from '../../utils/formatVisit';

// Check-in card: the running clock of an open check-in, its limit and expected end, and the Check in and Check out buttons.
// The check-in button stays off while "locked" is true, which is the case on a first visit until the identity checks are ticked.
export default function SessionTimer({ granted, locked = false, checkIn, ended, busy, onCheckIn, onCheckOut }) {
  // Read the texts and icons of the card.
  const { label, idleStatus, blockedStatus, runningStatus, endedStatus, checkedInAt, limitLabel, expectedLabel, checkInLabel, checkInIcon: CheckInIcon, checkingInLabel, checkOutLabel, checkOutIcon: CheckOutIcon, checkingOutLabel, clockLabel } = adminMemberLookupText.timer;
  // Seconds since the check-in started; the clock stays at zero without an open check-in.
  const seconds = useCheckInClock(checkIn?.checkInTime ?? null);
  const open = Boolean(checkIn);
  const clock = formatSessionClock(open ? seconds : 0);
  // The line under the clock that describes the session.
  const status = open ? runningStatus : ended ? endedStatus(ended.durationMinutes) : granted ? idleStatus : blockedStatus;
  const startedAt = checkIn?.checkInTime ? formatGymClock(checkIn.checkInTime) : '';
  const expected = checkIn?.expectedCheckoutTime ? formatGymClock(checkIn.expectedCheckoutTime) : '';

  // Render the clock, its status and the two buttons.
  return (
    <section aria-label={label} className="flex flex-col gap-2 rounded-xl bg-alabaster p-3">
      <p className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{label}</p>
      <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
        <p role="timer" aria-label={clockLabel} className="font-mono text-3xl font-extrabold leading-none tracking-wider tabular-nums sm:text-4xl">
          {clock}
        </p>
        <p aria-live="polite" className="text-[11px] text-muted">
          {status}
        </p>
      </div>
      {open && (
        <p className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-muted">
          {startedAt && (
            <span>
              {checkedInAt} <span className="font-bold text-charcoal">{startedAt}</span>
            </span>
          )}
          {checkIn.sessionLimitMinutes !== null && (
            <span>
              {limitLabel} <span className="font-bold text-charcoal">{formatDurationMinutes(checkIn.sessionLimitMinutes)}</span>
            </span>
          )}
          {expected && (
            <span>
              {expectedLabel} <span className="font-bold text-charcoal">{expected}</span>
            </span>
          )}
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button type="button" size="sm" disabled={!granted || locked || open || busy !== ''} onClick={onCheckIn} icon={<CheckInIcon aria-hidden="true" className="size-4" />} className="order-first uppercase tracking-wide">
          {busy === 'checkIn' ? checkingInLabel : checkInLabel}
        </Button>
        <Button type="button" variant="light" size="sm" disabled={!open || busy !== ''} onClick={onCheckOut} icon={<CheckOutIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
          {busy === 'checkOut' ? checkingOutLabel : checkOutLabel}
        </Button>
      </div>
    </section>
  );
}
