// Import shared pieces.
import Button from "../ui/Button";
// Import texts, helpers and constants.
import { trainerDetailText } from "../../data/member/trainerDetail";
import { formatSessionMoment } from "../../utils/formatSessionTime";
import { formatPrice } from "../../utils/formatPrice";
import { SESSION_HOLD_MINUTES } from "../../constants/gymTime";
import { MEMBER_ROUTES, buildCheckoutPath } from "../../constants/routes";

// Message shown after a slot was reserved: the hold, the session moment and the amount, with the links to pay and to the list of sessions.
export default function BookingConfirmation({ session, onReset }) {
  // Read the texts and the icon of the confirmation.
  const {
    icon: Icon,
    title,
    text,
    amountPrefix,
    currency,
    payLabel,
    sessionsLabel,
    anotherLabel,
  } = trainerDetailText.confirmation;

  // Render the message, the details and the actions.
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-start gap-2">
        <Icon
          aria-hidden="true"
          className="mt-0.5 size-5 shrink-0 text-emerald-600"
        />
        <div>
          <p role="status" className="text-sm font-extrabold">
            {title(SESSION_HOLD_MINUTES)}
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted sm:text-xs">
            {text}
          </p>
        </div>
      </div>
      <p className="rounded-xl bg-alabaster p-2.5 text-[11px] sm:text-xs">
        <span className="font-bold">
          {formatSessionMoment(session.scheduledAt)}{" "}
          {trainerDetailText.gymTimeNote}
        </span>
        {session.amount > 0 && (
          <span className="block text-muted">
            {amountPrefix}: {currency} {formatPrice(session.amount)}
          </span>
        )}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          to={buildCheckoutPath({ purpose: "trainer_session", id: session.id })}
          size="sm"
        >
          {payLabel}
        </Button>
        <Button to={MEMBER_ROUTES.MY_SESSIONS} variant="soft" size="sm">
          {sessionsLabel}
        </Button>
        <Button type="button" variant="soft" size="sm" onClick={onReset}>
          {anotherLabel}
        </Button>
      </div>
    </div>
  );
}
