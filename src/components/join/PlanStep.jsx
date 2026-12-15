// Import icons.
import { MdArrowForward, MdArrowBack, MdCheckCircle } from "react-icons/md";
// Import shared pieces.
import Button from "../ui/Button";
import Select from "../ui/Select";
import Spinner from "../ui/Spinner";
import AsyncState from "../ui/AsyncState";
import FormAlert from "../ui/FormAlert";
// Import the data hook, helpers and content.
import { usePlans } from "../../hooks/usePlans";
import { PLAN_CURRENCY, getPlanPrice } from "../../utils/planPricing";
import { formatPrice } from "../../utils/formatPrice";
import { cn } from "../../utils/cn";
import { durationOptions, planStep } from "../../data/join";
import { plansStates } from "../../data/membership";
import { t as tr } from '../../i18n/translate';

// Third step of the signup: choose a plan and a duration. The price shown is an estimate; the backend decides the amount charged.
export default function PlanStep({ planId, months, submitting, serverErrors, onSelectPlan, onChangeMonths, onSubmit, onBack }) {
  // Load the active plans.
  const { data: plans, loading, error, reload } = usePlans();
  // Plan currently selected by the member.
  const selected = plans?.find((plan) => plan.id === planId);
  // Backend messages for the fields of this step.
  const fieldErrors = [serverErrors.fields.plan, serverErrors.fields.duration_months].flat().filter(Boolean);
  const message = serverErrors.message || fieldErrors.join(" ");

  // Render the plan options, the duration selector and the actions.
  return (
    <div>
      <h2 className="text-lg font-extrabold tracking-tight sm:text-xl">{planStep.title}</h2>
      <p className="mt-0.5 text-xs text-muted">{planStep.description}</p>

      <div className="mt-3 flex flex-col gap-3">
        <AsyncState
          loading={loading}
          error={error}
          empty={plans?.length === 0}
          onRetry={reload}
          loadingLabel={plansStates.loading}
          errorMessage={plansStates.error}
          emptyMessage={plansStates.empty}
        >
          {/* Radio group of plans: exactly one can be selected. */}
          <div role="radiogroup" aria-label={tr("Membership plan")} className="grid gap-2">
            {plans?.map((plan) => {
              const active = plan.id === planId;
              return (
                <button
                  key={plan.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectPlan(plan.id)}
                  className={cn(
                    "flex items-start justify-between gap-3 rounded-2xl border p-3 text-left transition-colors",
                    active ? "border-gold bg-gold-soft" : "border-charcoal/10 bg-white hover:border-gold/60",
                  )}
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-bold">{plan.display_name}</span>
                    <span className="mt-0.5 block text-[11px] text-muted">{plan.description}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1 text-right">
                    <span className="text-xs font-extrabold">
                      {PLAN_CURRENCY} {formatPrice(getPlanPrice(plan, months))}
                    </span>
                    {active && <MdCheckCircle aria-hidden="true" className="size-4 text-gold-deep" />}
                  </span>
                </button>
              );
            })}
          </div>

          <Select
            id="join-months"
            label={planStep.durationLabel}
            options={durationOptions}
            value={String(months)}
            onChange={(event) => onChangeMonths(Number(event.target.value))}
          />

          {/* Estimated total for the selected plan and duration. */}
          {selected && (
            <p className="rounded-xl bg-gold-soft px-3 py-2 text-xs">
              <span className="font-bold">{planStep.estimateLabel}: </span>
              {PLAN_CURRENCY} {formatPrice(getPlanPrice(selected, months))}
              <span className="block text-[11px] text-muted">{planStep.estimateNote}</span>
            </p>
          )}
        </AsyncState>

        {/* Remind the member to pick a plan once the list is visible. */}
        {plans?.length > 0 && !selected && <p className="text-[11px] text-muted">{planStep.missingPlan}</p>}
        <FormAlert status="error" message={message} />
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            size="sm"
            disabled={submitting || !selected}
            onClick={onSubmit}
            icon={submitting ? <Spinner /> : <MdArrowForward aria-hidden="true" />}
          >
            {planStep.submitLabel}
          </Button>
          <Button type="button" size="sm" variant="dark" onClick={onBack} icon={<MdArrowBack aria-hidden="true" />}>
            {planStep.backLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
