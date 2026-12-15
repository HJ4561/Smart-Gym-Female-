// Import React helper.
import { useEffect } from 'react';
// Import shared pieces.
import AsyncState from '../ui/AsyncState';
import Select from '../ui/Select';
import Spinner from '../ui/Spinner';
// Import hooks, helpers and texts.
import { usePlans } from '../../hooks/usePlans';
import { useFacilities } from '../../hooks/useFacilities';
import { useBookableFacilityIds } from '../../hooks/useBookableFacilityIds';
import { PLAN_CURRENCY, getPlanPrice } from '../../utils/planPricing';
import { formatPrice } from '../../utils/formatPrice';
import { cn } from '../../utils/cn';
import { durationOptions } from '../../data/join';
import { deskWalkInText } from '../../data/desk/walkIn';

// Plan, length, extra facilities and the amount to collect.
// "choice" holds the selected plan, length and facilities, "quote" the answer of the price request and "error" the message of a missing plan.
export default function WalkInPlanFields({ choice, onChange, quote, error }) {
  // Read the texts of the section.
  const { plan: planText, facilities: facilityText, quote: quoteText, sections } = deskWalkInText;
  const { selectedIcon: SelectedIcon } = planText;
  const { icon: QuoteIcon } = quoteText;
  // Load the active plans and the facilities that can be added.
  const plans = usePlans();
  const facilities = useFacilities();
  // The facilities that can be added to a membership; a facility outside this set is shown but cannot be ticked.
  const bookableIds = useBookableFacilityIds();
  const isLocked = (id) => Boolean(bookableIds) && !bookableIds.has(id);

  // Drop a ticked facility as soon as it turns out that it cannot be added.
  useEffect(() => {
    if (!bookableIds) return;
    const allowed = choice.facilityIds.filter((id) => bookableIds.has(id));
    if (allowed.length !== choice.facilityIds.length) onChange({ facilityIds: allowed });
  }, [bookableIds, choice.facilityIds, onChange]);

  // Tick or untick one facility.
  const toggleFacility = (id) => {
    const next = choice.facilityIds.includes(id) ? choice.facilityIds.filter((value) => value !== id) : [...choice.facilityIds, id];
    onChange({ facilityIds: next });
  };

  // Render the plans, the length, the facilities and the price card.
  return (
    <div className="flex flex-col gap-3">
      <AsyncState loading={plans.loading} error={plans.error} empty={plans.data?.length === 0} onRetry={plans.reload} loadingLabel={planText.loading} errorMessage={planText.error} emptyMessage={planText.empty}>
        <div role="radiogroup" aria-label={planText.planGroupLabel} className="grid gap-2 sm:grid-cols-2">
          {plans.data?.map((plan) => {
            const active = plan.id === choice.planId;
            return (
              <button
                key={plan.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChange({ planId: plan.id })}
                className={cn('flex items-start justify-between gap-3 rounded-2xl border p-3 text-left transition-colors', active ? 'border-gold bg-gold-soft' : 'border-charcoal/10 bg-white hover:border-gold/60')}
              >
                <span className="min-w-0">
                  <span className="block text-sm font-bold">{plan.display_name}</span>
                  {plan.description && <span className="mt-0.5 block text-[11px] text-muted">{plan.description}</span>}
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1 text-right">
                  <span className="text-xs font-extrabold">
                    {PLAN_CURRENCY} {formatPrice(getPlanPrice(plan, choice.months))}
                  </span>
                  {active && <SelectedIcon aria-hidden="true" className="size-4 text-gold-deep" />}
                </span>
              </button>
            );
          })}
        </div>
      </AsyncState>
      {error && (
        <p role="alert" className="text-[11px] font-medium text-red-600">
          {error}
        </p>
      )}
      <Select id="walk-in-months" label={planText.durationLabel} options={durationOptions} value={String(choice.months)} onChange={(event) => onChange({ months: Number(event.target.value) })} className="sm:max-w-48" />

      <fieldset className="flex flex-col gap-1.5">
        <legend className="text-[11px] font-semibold">{sections.facilities}</legend>
        <p className="text-[10px] text-muted">{facilityText.optionalNote}</p>
        <AsyncState loading={facilities.loading} error={facilities.error} empty={facilities.data.length === 0} onRetry={facilities.reload} loadingLabel={facilityText.loading} errorMessage={facilityText.error} emptyMessage={facilityText.empty}>
          <ul aria-label={facilityText.groupLabel} className="grid gap-1.5 sm:grid-cols-2">
            {facilities.data.map((facility) => (
              <li key={facility.id}>
                <label className={cn('flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold shadow-card', isLocked(facility.id) ? 'cursor-not-allowed opacity-50' : 'cursor-pointer')}>
                  <input type="checkbox" checked={choice.facilityIds.includes(facility.id)} disabled={isLocked(facility.id)} onChange={() => toggleFacility(facility.id)} className="size-4 accent-gold" />
                  {facility.name}
                  {isLocked(facility.id) && <span className="ml-auto text-[10px] font-medium text-muted">{facilityText.notBookable}</span>}
                </label>
              </li>
            ))}
          </ul>
        </AsyncState>
      </fieldset>

      {/* The amount comes from the backend, so the desk collects exactly what the member is charged. */}
      <div aria-live="polite" className="flex items-center gap-2 rounded-xl bg-gold-soft px-3 py-2 text-xs">
        <QuoteIcon aria-hidden="true" className="size-4 shrink-0 text-gold-dark" />
        {!choice.planId ? (
          <span className="text-muted">{quoteText.placeholder}</span>
        ) : quote.loading ? (
          <span className="inline-flex items-center gap-1.5 text-muted">
            <Spinner className="size-3.5" />
            {quoteText.loading}
          </span>
        ) : quote.error ? (
          <span className="font-medium text-red-600">{quote.message || quoteText.error}</span>
        ) : (
          <span>
            <span className="font-bold">{quoteText.label}: </span>
            {quoteText.currency} {formatPrice(quote.amount)}
          </span>
        )}
      </div>
    </div>
  );
}
