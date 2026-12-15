// Import shared pieces.
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import StatusPill from '../member-shared/StatusPill';
import PaidClassOptions from './PaidClassOptions';
import PaidAccessList from './PaidAccessList';
import ClassPostsPanel from './ClassPostsPanel';
// Import the texts and the helpers.
import { classesText } from '../../data/member/classes';
import { formatClassTime } from '../../utils/buildClassesModel';
import { formatMoney } from '../../utils/formatMoney';

// One class of the selected day: time, status badges, name, category, level, trainer, room, spots and the action of the member.
// Leaving a class releases a weekly place, so cancelling needs a second press.
// A paid class shows its prices and the two ways to join instead of the booking button, and lists what the member already paid; a paid session is cancelled with a second press as well.
export default function ClassCard({ item, running, disabled, confirming, confirmingDate = null, onBook, onAskCancel, onKeep, onCancel, onAskCancelSession, onKeepSession, onCancelSession }) {
  // Read the texts and the icons of the card.
  const { timeIcon: TimeIcon, trainerIcon: TrainerIcon, roomIcon: RoomIcon, trainerPrefix, spotsLeft, fullLabel, bookedLabel, waitlistLabel, bookLabel, waitlistActionLabel, cancelBookingLabel, leaveWaitlistLabel, confirmLabel, keepLabel } = classesText.card;
  const enrolled = item.myStatus === 'enrolled';
  const waitlisted = item.myStatus === 'waitlist';
  const spinner = running ? <Spinner className="size-3" /> : undefined;
  const { pill: paidPill, pillIcon: PaidPillIcon, priceLine } = classesText.paid;
  // A paid class offers the paid choices while the member has no access to it; an access that is open but unreadable offers nothing more to pay.
  const showPaidOptions = item.isPaid && item.access.kind === '' && item.locked !== false;
  // The spots line is printed in the footer of a free class, and inside the choices of a paid class that offers its dates.
  const spotsText = item.spotsLeft === null ? '' : item.isFull ? fullLabel : spotsLeft(item.spotsLeft, item.capacity);

  // Render the card; a plain block, because the list item around it comes from the page.
  return (
    <div className="flex h-full flex-col gap-2 rounded-2xl bg-white p-3 shadow-card">
      {/* Time on the left and the status badges on the right. */}
      <div className="flex items-start justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-gold-deep">
          <TimeIcon aria-hidden="true" className="size-3.5" />
          {formatClassTime(item)}
        </span>
        <div className="flex flex-wrap items-center justify-end gap-1">
          {item.isPaid && (
            <StatusPill tone="warning" icon={PaidPillIcon}>
              {paidPill}
            </StatusPill>
          )}
          {enrolled && <StatusPill tone="success">{bookedLabel}</StatusPill>}
          {waitlisted && <StatusPill tone="warning">{waitlistLabel(item.waitlistPosition)}</StatusPill>}
        </div>
      </div>

      {/* Name, category and level, then the trainer and the room. */}
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="text-sm font-extrabold leading-snug">{item.name}</h3>
        {(item.categoryLabel || item.levelLabel) && (
          <div className="flex flex-wrap items-center gap-1">
            {item.categoryLabel && <StatusPill tone="neutral">{item.categoryLabel}</StatusPill>}
            {item.levelLabel && <StatusPill tone="muted">{item.levelLabel}</StatusPill>}
          </div>
        )}
        {(item.trainer || item.location) && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted">
            {item.trainer && (
              <p className="flex items-center gap-1">
                <TrainerIcon aria-hidden="true" className="size-3.5" />
                {trainerPrefix} {item.trainer}
              </p>
            )}
            {item.location && (
              <p className="flex items-center gap-1">
                <RoomIcon aria-hidden="true" className="size-3.5" />
                {item.location}
              </p>
            )}
          </div>
        )}
        {item.description && <p className="text-[11px] leading-relaxed text-muted sm:text-xs">{item.description}</p>}
        {item.isPaid && item.pricePerSession !== null && <p className="text-[11px] font-semibold text-gold-deep">{priceLine(formatMoney(item.pricePerSession))}</p>}
        {item.isPaid && (
          <PaidAccessList
            access={item.access}
            running={running}
            disabled={disabled}
            confirmingDate={confirmingDate}
            onAskCancel={(date) => onAskCancelSession(item.id, date)}
            onKeep={onKeepSession}
            onCancel={(date) => onCancelSession(item.id, date)}
          />
        )}
      </div>

      {/* A booked class lets the member read what the coach shares. */}
      {enrolled && <ClassPostsPanel classId={item.id} />}

      {/* A paid class never books a weekly spot; it offers the paid choices and the dates with their free spots. */}
      {showPaidOptions && <PaidClassOptions item={item} spotsText={spotsText} />}

      {/* Footer pinned to the bottom of the card: the free spots on the left and the action of the member on the right. */}
      {(!item.isPaid || (!showPaidOptions && spotsText !== '')) && (
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-charcoal/10 pt-2">
          {spotsText && <p className="text-[11px] font-semibold">{spotsText}</p>}
          {!item.isPaid && (
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {!enrolled && !waitlisted && (
                <Button type="button" size="sm" onClick={() => onBook(item.id)} disabled={disabled} icon={spinner}>
                  {item.isFull ? waitlistActionLabel : bookLabel}
                </Button>
              )}
              {(enrolled || waitlisted) && !confirming && (
                <Button type="button" size="sm" variant="light" onClick={() => onAskCancel(item.id)} disabled={disabled}>
                  {enrolled ? cancelBookingLabel : leaveWaitlistLabel}
                </Button>
              )}
              {(enrolled || waitlisted) && confirming && (
                <>
                  <Button type="button" size="sm" variant="dark" onClick={() => onCancel(item.id)} disabled={disabled} icon={spinner}>
                    {confirmLabel}
                  </Button>
                  <button type="button" onClick={onKeep} disabled={disabled} className="text-[11px] font-bold text-gold-deep hover:underline disabled:opacity-50">
                    {keepLabel}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
