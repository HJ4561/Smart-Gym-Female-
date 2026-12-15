// Import React helpers and the router link.
import { useState } from "react";
import { Link } from "react-router-dom";
// Import shared pieces.
import Button from "../ui/Button";
import SmartImage from "../ui/SmartImage";
import PanelCard from "../member-shared/PanelCard";
import StatusPill from "../member-shared/StatusPill";
// Import texts, helpers and constants.
import { mySessionsText } from "../../data/member/mySessions";
import {
  formatGymClock,
  formatSessionMoment,
  getHoldEnd,
} from "../../utils/formatSessionTime";
import { formatMoney } from "../../utils/formatMoney";
import { getInitials } from "../../utils/getInitials";
import {
  buildCheckoutPath,
  buildMemberTrainerPath,
} from "../../constants/routes";

// One coaching session: coach with photo, status, moment on the gym clock, length, price and focus area; an upcoming session also offers payment while it is held and a two-step cancellation.
export default function MySessionCard({
  session,
  readOnly = false,
  onCancel,
  cancelling = false,
  error = "",
}) {
  // Whether the question "Cancel this session?" is open.
  const [confirming, setConfirming] = useState(false);
  // Read the texts of the card.
  const {
    coachFallback,
    whenLabel,
    lengthLabel,
    priceLabel,
    gymTimeNote,
    movedFromPrefix,
    coachNotePrefix,
    minutesSuffix,
    currency,
    freeLabel,
    payLabel,
    heldUntil,
    cancelLabel,
    cancelQuestion,
    confirmYes,
    confirmNo,
    statusLabels,
    statusTones,
  } = mySessionsText.card;
  // A session that waits for payment can be paid only while its hold lasts.
  const holdEnd =
    session.status === "pending_payment" ? getHoldEnd(session.createdAt) : null;
  const canPay = !readOnly && holdEnd !== null && new Date() < holdEnd;
  // The name and the line under it come from the session; a coach without a name gets a neutral label.
  const coachName = session.trainerName || coachFallback;
  // The focus area and the notes share one line.
  const details = [session.focusArea, session.notes]
    .filter(Boolean)
    .join(" — ");

  // A session that was moved shows the moment it had before, and the note of the coach about the change.
  const previous = formatSessionMoment(session.rescheduledFrom);
  const movedFrom =
    previous && previous !== formatSessionMoment(session.scheduledAt)
      ? `${movedFromPrefix} ${previous}`
      : "";

  // Render the coach and the status, the three facts, the details and the actions.
  return (
    <PanelCard className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-gold-soft text-sm font-extrabold text-charcoal">
            {session.trainerPhoto ? (
              <SmartImage src={session.trainerPhoto} alt={coachName} />
            ) : (
              <span aria-hidden="true">{getInitials(coachName)}</span>
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold sm:text-base">
              {session.trainerId !== null && session.trainerName ? (
                <Link
                  to={buildMemberTrainerPath(session.trainerId)}
                  className="hover:underline focus-visible:underline"
                >
                  {coachName}
                </Link>
              ) : (
                coachName
              )}
            </p>
            {session.trainerTitle && (
              <p className="truncate text-[11px] text-muted sm:text-xs">
                {session.trainerTitle}
              </p>
            )}
          </div>
        </div>
        <StatusPill tone={statusTones[session.status] ?? "neutral"}>
          {statusLabels[session.status] ?? session.status}
        </StatusPill>
      </div>

      {/* Moment, length and price of the session. */}
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 min-[420px]:grid-cols-3">
        <div className="col-span-2 min-w-0 min-[420px]:col-span-1">
          <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
            {whenLabel}
          </dt>
          <dd className="text-xs font-extrabold sm:text-sm">
            {formatSessionMoment(session.scheduledAt)}
            <span className="ml-1 text-[10px] font-normal text-muted">
              {gymTimeNote}
            </span>
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
            {lengthLabel}
          </dt>
          <dd className="text-xs font-semibold sm:text-sm">
            {session.minutes} {minutesSuffix}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
            {priceLabel}
          </dt>
          <dd className="text-xs font-semibold sm:text-sm">
            {session.amount > 0
              ? `${currency} ${formatMoney(session.amount)}`
              : freeLabel}
          </dd>
        </div>
      </dl>

      {(movedFrom || session.changeNote) && (
        <div className="rounded-lg bg-gold-soft px-2.5 py-1.5 text-[11px] leading-relaxed sm:text-xs">
          {movedFrom && <p className="font-bold text-gold-deep">{movedFrom}</p>}
          {session.changeNote && (
            <p className="text-charcoal">
              {coachNotePrefix} {session.changeNote}
            </p>
          )}
        </div>
      )}

      {details && (
        <p className="text-xs leading-relaxed text-muted sm:text-sm">
          {details}
        </p>
      )}

      {/* Payment hold of an unpaid session. */}
      {canPay && (
        <p className="text-[11px] text-muted">
          {heldUntil} {formatGymClock(holdEnd.toISOString())} {gymTimeNote}
        </p>
      )}

      {/* Actions of an upcoming session. */}
      {!readOnly && (
        <div className="flex flex-wrap items-center gap-2 border-t border-charcoal/10 pt-3">
          {canPay && (
            <Button
              to={buildCheckoutPath({
                purpose: "trainer_session",
                id: session.id,
              })}
              size="xs"
            >
              {payLabel}
            </Button>
          )}
          {confirming ? (
            <>
              <span className="text-[11px] font-bold">{cancelQuestion}</span>
              <Button
                type="button"
                variant="dark"
                size="xs"
                onClick={() => {
                  setConfirming(false);
                  onCancel(session.id);
                }}
              >
                {confirmYes}
              </Button>
              <Button
                type="button"
                variant="soft"
                size="xs"
                onClick={() => setConfirming(false)}
              >
                {confirmNo}
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="soft"
              size="xs"
              disabled={cancelling}
              onClick={() => setConfirming(true)}
            >
              {cancelLabel}
            </Button>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="text-[11px] font-medium text-red-700">
          {error}
        </p>
      )}
    </PanelCard>
  );
}
