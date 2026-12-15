// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import PanelCard from "../member-shared/PanelCard";
import StatusPill from "../member-shared/StatusPill";
// Import texts and helpers.
import { nutritionText } from "../../data/member/nutrition";
import { formatPrice } from "../../utils/formatPrice";
import { formatReviewDate } from "../../utils/buildNutritionModel";
import { formatMoney } from "../../utils/formatMoney";

// Card with the plan of the member: name, goal, cycle, status, the five daily targets and the review state; without a plan it invites the member to pick a specialist.
export default function PlanCard({ plan }) {
  // Read the texts and icons of the card.
  const {
    eyebrow,
    title,
    cycleLabel,
    targetsTitle,
    targets,
    activeStatus,
    waitingReview,
    reviewedPrefix,
    reviewIcon: ReviewIcon,
    notesTitle,
    awaitingPaymentLabel,
    awaitingPaymentNote,
    payLabel,
    emptyIcon: EmptyIcon,
    emptyTitle,
    emptyText,
  } = nutritionText.plan;

  // A member without a plan sees a short invitation.
  if (!plan) {
    return (
      <Reveal from="right" distance={50} duration={0.7}>
        <PanelCard className="flex flex-col items-center gap-2 border-t-4 border-gold py-6 text-center">
          <span
            aria-hidden="true"
            className="grid size-11 place-items-center rounded-full bg-gold-soft text-2xl text-gold-dark"
          >
            <EmptyIcon />
          </span>
          <h2 className="text-sm font-extrabold">{emptyTitle}</h2>
          <p className="max-w-60 text-[11px] leading-relaxed text-muted">
            {emptyText}
          </p>
        </PanelCard>
      </Reveal>
    );
  }

  // The review line says whether staff have looked at the plan yet; an unreadable date counts as not reviewed.
  const reviewedOn = formatReviewDate(plan.reviewedAt);

  // Render the heading, the status, the targets, the review line and the notes.
  return (
    <Reveal from="right" distance={50} duration={0.7}>
      <PanelCard className="flex flex-col gap-2 border-t-4 border-gold">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
              {eyebrow}
            </p>
            <h2 className="text-lg font-extrabold leading-tight">{title}</h2>
          </div>
          {plan.awaitingPayment ? (
            <StatusPill tone="warning" className="normal-case tracking-normal">
              {awaitingPaymentLabel}
            </StatusPill>
          ) : (
            plan.status && (
              <StatusPill
                tone={plan.status === activeStatus ? "success" : "neutral"}
                className="normal-case tracking-normal"
              >
                {plan.status}
              </StatusPill>
            )
          )}
        </div>

        <div className="rounded-xl bg-alabaster px-3 py-2">
          <p className="text-sm font-extrabold">{plan.name}</p>
          <p className="text-[11px] text-muted">
            {plan.goalLabel}
            {plan.goalLabel && plan.cycleWeeks > 0 && (
              <span aria-hidden="true"> · </span>
            )}
            {plan.cycleWeeks > 0 && cycleLabel(plan.cycleWeeks)}
          </p>
        </div>

        {/* A plan that waits for payment shows its price and the pay button; its targets start counting after the payment. */}
        {plan.awaitingPayment && (
          <div className="flex flex-col gap-2 rounded-xl bg-gold-soft p-3">
            <p className="text-[11px] font-semibold">{awaitingPaymentNote}</p>
            {plan.price !== null && plan.payPath && (
              <Button to={plan.payPath} size="sm" className="self-start">
                {payLabel(formatMoney(plan.price))}
              </Button>
            )}
          </div>
        )}

        {/* The five daily targets. */}
        {!plan.awaitingPayment && (
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gold-dark">
              {targetsTitle}
            </h3>
            <ul className="mt-1 grid grid-cols-3 gap-1">
              {targets.map((target) => (
                <li
                  key={target.id}
                  className="min-w-0 rounded-lg bg-alabaster px-2 py-1"
                >
                  <p className="truncate text-[9px] text-muted">
                    {target.label}
                  </p>
                  <p className="truncate text-[11px] font-extrabold">
                    {formatPrice(plan[target.id])}{" "}
                    <span className="text-[9px] font-normal text-muted">
                      {target.unit}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="flex items-center gap-1.5 text-[11px] text-muted">
          <ReviewIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-gold-dark"
          />
          {reviewedOn ? `${reviewedPrefix} ${reviewedOn}` : waitingReview}
        </p>

        {plan.notes && (
          <div className="rounded-xl bg-gold-soft/50 p-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-deep">
              {notesTitle}
            </p>
            <p className="mt-0.5 whitespace-pre-line text-[11px] leading-relaxed">
              {plan.notes}
            </p>
          </div>
        )}
      </PanelCard>
    </Reveal>
  );
}
