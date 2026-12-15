// Import React state and the router hook that opens the payments page.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import FilterChip from "../ui/FilterChip";
import PanelCard from "../member-shared/PanelCard";
// Import texts, constants and helpers.
import { membershipText } from "../../data/member/membership";
import { buildRenewalPath } from "../../constants/routes";
import { getRenewalEstimate } from "../../utils/buildMembershipModel";
import {
  describePeriod,
  getAnnualSavingPercent,
} from "../../utils/planPricing";
import { formatPrice } from "../../utils/formatPrice";
import { cn } from "../../utils/cn";

// Months of the first selection: one month is the shortest renewal.
const DEFAULT_MONTHS = 1;

// Pick the plan that is selected first: the plan of the current membership when it can be chosen, otherwise the first plan that has a price.
function pickInitialPlanId(plans, currentPlanId) {
  const current = plans.find(
    (plan) => plan.priced && String(plan.id) === String(currentPlanId),
  );
  return (current ?? plans.find((plan) => plan.priced))?.id ?? null;
}

// Card that renews the membership: plan tiles, the length of the renewal, the estimated price and the button that opens the payment.
// A failed plans request replaces the card by a short line with a retry button; an empty list hides the card.
export default function RenewalCard({ plans, currentPlanId, failed, onRetry }) {
  // Read the texts of the card.
  const {
    renewal,
    currency,
    retryLabel,
    retryIcon: RetryIcon,
  } = membershipText;
  const {
    eyebrow,
    eyebrowIcon: EyebrowIcon,
    title,
    description,
    plansLabel,
    monthsLabel,
    monthOptions,
    monthLabel,
    savingBadge,
    planPrice,
    priceMissing,
    estimate,
    estimateNote,
    action,
    visibleFeatures,
    plansFailed,
  } = renewal;
  // Router function that opens the payments page.
  const navigate = useNavigate();
  // The plan and the length of the renewal that are selected.
  const [selectedId, setSelectedId] = useState(() =>
    pickInitialPlanId(plans, currentPlanId),
  );
  const [months, setMonths] = useState(DEFAULT_MONTHS);

  // A failed plans request leaves only a short line and a retry button.
  if (failed) {
    return (
      <Reveal from="up" distance={30} duration={0.6}>
        <PanelCard
          role="alert"
          className="flex flex-col items-start gap-2 text-xs text-muted"
        >
          <p>{plansFailed}</p>
          <Button
            type="button"
            size="xs"
            variant="dark"
            onClick={onRetry}
            icon={<RetryIcon aria-hidden="true" />}
          >
            {retryLabel}
          </Button>
        </PanelCard>
      </Reveal>
    );
  }
  // Without plans there is nothing to renew with, so the card is hidden.
  if (plans.length === 0) return null;

  // Find the selected plan and compute the estimate for display; both stay empty when no plan can be selected.
  const selected = plans.find((plan) => plan.id === selectedId) ?? null;
  const price = getRenewalEstimate(selected, months);
  // The saving of the yearly rate is shown on the longest button only when the plan has both rates.
  const saving =
    selected && selected.priced && selected.annualPrice !== null
      ? getAnnualSavingPercent({
          price_monthly: selected.monthlyPrice,
          price_annual: selected.annualPrice,
        })
      : 0;
  const longestMonths = monthOptions[monthOptions.length - 1];

  // Open the payments page with the plan and the months in the address; no request is sent from this page.
  const handleRenew = () => {
    if (!selected) return;
    navigate(buildRenewalPath({ planId: selected.id, months }));
  };

  // Render the heading, the plan tiles, the length buttons, the estimate and the action.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard
        as="section"
        aria-label={title}
        className="@container flex flex-col gap-3 border-t-4 border-gold"
      >
        <div>
          <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-gold-dark">
            <EyebrowIcon aria-hidden="true" className="size-3.5" />
            {eyebrow}
          </p>
          <h2 className="text-base font-extrabold leading-tight sm:text-lg">
            {title}
          </h2>
          <p className="mt-0.5 text-[11px] text-muted sm:text-xs">
            {description}
          </p>
        </div>

        {/* One tile per plan; a plan without a price is shown but cannot be selected. */}
        <div
          role="group"
          aria-label={plansLabel}
          className="grid gap-2 @md:grid-cols-2 @4xl:grid-cols-3"
        >
          {plans.map((plan) => {
            const active = plan.id === selectedId;
            return (
              <button
                key={plan.id}
                type="button"
                aria-pressed={active}
                disabled={!plan.priced}
                onClick={() => setSelectedId(plan.id)}
                className={cn(
                  "flex min-w-0 flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                  active
                    ? "border-gold bg-gold-soft"
                    : "border-transparent bg-alabaster hover:border-gold/50",
                )}
              >
                <span className="text-xs font-extrabold">{plan.name}</span>
                <span className="text-[11px] font-bold text-gold-deep">
                  {plan.priced
                    ? planPrice(formatPrice(plan.monthlyPrice))
                    : priceMissing}
                </span>
                <span className="flex flex-col gap-0.5 text-[10px] text-muted">
                  {plan.features.slice(0, visibleFeatures).map((feature) => (
                    <span key={feature} className="truncate">
                      {feature}
                    </span>
                  ))}
                </span>
              </button>
            );
          })}
        </div>

        {/* Length of the renewal. */}
        <div
          role="group"
          aria-label={monthsLabel}
          className="flex flex-wrap gap-2"
        >
          {monthOptions.map((option) => (
            <FilterChip
              key={option}
              active={option === months}
              onClick={() => setMonths(option)}
            >
              {monthLabel(option)}
              {option === longestMonths && saving > 0 && (
                <span className="ml-1.5 rounded-full bg-charcoal px-1.5 py-0.5 text-[9px] font-bold text-gold">
                  {savingBadge(saving)}
                </span>
              )}
            </FilterChip>
          ))}
        </div>

        {/* The estimate is for display only and says so. */}
        <div className="rounded-2xl bg-alabaster px-3 py-2.5">
          <p className="text-sm font-extrabold">
            {price === null
              ? priceMissing
              : estimate(formatPrice(price), describePeriod(months))}
          </p>
          <p className="text-[11px] text-muted">{estimateNote}</p>
        </div>

        <div className="flex justify-end">
          <Button
            type="button"
            size="sm"
            disabled={!selected}
            onClick={handleRenew}
          >
            {action}
          </Button>
        </div>
      </PanelCard>
    </Reveal>
  );
}
