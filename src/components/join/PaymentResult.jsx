// Import icons.
import { MdCheckCircle, MdErrorOutline, MdHourglassTop } from "react-icons/md";
// Import shared pieces.
import Button from "../ui/Button";
import Spinner from "../ui/Spinner";
// Import constants, content and helpers.
import { ROUTES } from "../../constants/routes";
import { paymentResult } from "../../data/join";
import { cn } from "../../utils/cn";

// Visual settings of every phase: the content block, an icon and the colours of the icon badge.
const PHASES = {
  verifying: { content: paymentResult.verifying, badge: "bg-gold-soft text-charcoal" },
  pending: { content: paymentResult.verifying, badge: "bg-gold-soft text-charcoal" },
  timeout: { content: paymentResult.timeout, badge: "bg-gold-soft text-charcoal", Icon: MdHourglassTop },
  review: { content: paymentResult.review, badge: "bg-gold-soft text-charcoal", Icon: MdHourglassTop },
  paid: { content: paymentResult.paid, badge: "bg-emerald-100 text-emerald-700", Icon: MdCheckCircle },
  failed: { content: paymentResult.failed, badge: "bg-red-100 text-red-700", Icon: MdErrorOutline },
  unreachable: { content: paymentResult.unreachable, badge: "bg-red-100 text-red-700", Icon: MdErrorOutline },
  error: { content: paymentResult.error, badge: "bg-red-100 text-red-700", Icon: MdErrorOutline },
  missing: { content: paymentResult.missing, badge: "bg-gold-soft text-charcoal", Icon: MdErrorOutline },
};

// Result card of the payment callback page; the paid phase is the green PAYMENT CONFIRMED screen.
export default function PaymentResult({ phase, result, error, onRetry, onCheckStatus }) {
  // Pick the settings of the current phase.
  const { content, badge, Icon } = PHASES[phase];
  const paid = phase === "paid";
  // The backend explains why a payment failed; show it when there is a reason.
  const failureReason = phase === "failed" ? result?.payment_failure_reason : "";
  // A message from the backend for generic errors.
  const detail = phase === "error" ? error?.detail : "";

  // Render the badge, the title, the text and the actions of the phase.
  return (
    <div
      role={paid ? "status" : undefined}
      className={cn(
        "mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl p-6 text-center shadow-card",
        paid ? "bg-emerald-50" : "bg-white",
      )}
    >
      <span className={cn("grid size-14 place-items-center rounded-full", badge)}>
        {Icon ? <Icon aria-hidden="true" className="size-8" /> : <Spinner className="size-6" />}
      </span>
      <h2 className={cn("text-xl font-extrabold tracking-tight", paid && "text-emerald-800")}>{content.title}</h2>
      <p className="text-xs leading-relaxed text-muted">{content.text}</p>
      {failureReason && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{failureReason}</p>}
      {detail && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{detail}</p>}

      {/* Actions depend on the phase. */}
      <div className="mt-1 flex w-full flex-col gap-2">
        {phase === "timeout" && (
          <Button type="button" size="sm" onClick={onCheckStatus}>
            {paymentResult.timeout.action}
          </Button>
        )}
        {phase === "unreachable" && (
          <Button type="button" size="sm" onClick={onRetry}>
            {paymentResult.unreachable.action}
          </Button>
        )}
        {phase === "failed" && (
          <Button to={ROUTES.JOIN} size="sm">
            {paymentResult.failed.action}
          </Button>
        )}
        {phase === "missing" && (
          <Button to={ROUTES.JOIN} size="sm">
            {paymentResult.missing.action}
          </Button>
        )}
        {(paid || phase === "error" || phase === "review") && (
          <Button to={ROUTES.HOME} size="sm" variant={paid ? "dark" : "primary"}>
            {paymentResult.homeLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
