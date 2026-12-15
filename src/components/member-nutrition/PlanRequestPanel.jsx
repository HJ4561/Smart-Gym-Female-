// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import FormAlert from "../ui/FormAlert";
import PanelCard from "../member-shared/PanelCard";
// Import the hook, texts, helpers and constants.
import { usePlanRequest } from "../../hooks/usePlanRequest";
import { nutritionistDetailText } from "../../data/member/nutritionistDetail";
import { nutritionText } from "../../data/member/nutrition";
import { GOALS } from "../../utils/buildNutritionModel";
import { formatPrice } from "../../utils/formatPrice";
import { MEMBER_ROUTES } from "../../constants/routes";

// Plan request panel of the specialist page: one goal choice and a free, instant request. A specialist who takes no clients shows a notice instead.
export default function PlanRequestPanel({ nutritionist }) {
  // Read the texts and icons of the panel.
  const {
    requestTitle,
    requestIcon: RequestIcon,
    requestDescription,
    freeNote,
    paidNote,
    goalIcons,
    currency,
    goalLabel,
    requestLabel,
    requestingLabel,
    existingPlanLine,
    notAcceptingNotice,
    noticeIcon: NoticeIcon,
    success,
  } = nutritionistDetailText;
  const { targets } = nutritionText.plan;
  // Get the form state and the request.
  const request = usePlanRequest({ nutritionistId: nutritionist.id });
  const { register, formState } = request.form;
  const SuccessIcon = success.icon;
  // The message under the goal cards and the error of the goal choice.
  const goalError = formState.errors.goal?.message;
  // A specialist with a rate above zero is paid for at checkout; the button then shows the fee.
  const charges = nutritionist.rate > 0;

  // A specialist who takes no clients cannot be asked for a plan.
  if (!nutritionist.accepting) {
    return (
      <Reveal from="right" distance={50} duration={0.7}>
        <PanelCard id="request" className="flex items-start gap-2">
          <NoticeIcon
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-gold-dark"
          />
          <p className="text-[11px] leading-relaxed text-muted sm:text-xs">
            {notAcceptingNotice}
          </p>
        </PanelCard>
      </Reveal>
    );
  }

  // Render the heading and either the confirmation with the new targets or the form.
  return (
    <Reveal from="right" distance={50} duration={0.7}>
      <PanelCard id="request" className="flex flex-col gap-3">
        <h2 className="flex items-center gap-2 text-sm font-extrabold sm:text-base">
          <RequestIcon aria-hidden="true" className="size-5 text-gold" />
          {requestTitle}
        </h2>

        {request.plan ? (
          <div className="flex flex-col gap-3">
            <div
              role="status"
              className="flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-emerald-800"
            >
              <SuccessIcon
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0"
              />
              <p className="text-xs">
                <span className="font-extrabold">{success.title}</span>{" "}
                {success.text}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-gold-dark">
                {success.targetsTitle}
              </h3>
              <ul className="mt-1.5 grid grid-cols-2 gap-1.5">
                {targets.map((target) => (
                  <li
                    key={target.id}
                    className="rounded-xl bg-alabaster px-2.5 py-2"
                  >
                    <p className="text-[10px] text-muted">{target.label}</p>
                    <p className="text-xs font-extrabold">
                      {formatPrice(request.plan[target.id])}{" "}
                      <span className="font-normal text-muted">
                        {target.unit}
                      </span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <Button
              to={MEMBER_ROUTES.NUTRITIONISTS}
              variant="dark"
              size="sm"
              className="w-full"
            >
              {success.openLabel}
            </Button>
          </div>
        ) : (
          <form
            onSubmit={request.onSubmit}
            noValidate
            className="flex flex-col gap-2.5"
          >
            <p className="text-[11px] leading-relaxed text-muted sm:text-xs">
              {requestDescription(nutritionist.name)}
              {!charges && ` ${freeNote}`}
            </p>
            {request.currentPlan && (
              <p className="rounded-xl bg-alabaster px-3 py-2 text-[11px] font-bold">
                {existingPlanLine(request.currentPlan.name)}
              </p>
            )}
            {/* One selectable card per goal; the native radio buttons keep the choice reachable with the keyboard. */}
            <fieldset
              aria-describedby={goalError ? "plan-goal-error" : undefined}
              className="flex min-w-0 flex-col gap-1.5"
            >
              <legend className="mb-1 text-[11px] font-semibold text-charcoal">
                {goalLabel}
              </legend>
              {GOALS.map((goal) => {
                const GoalIcon = goalIcons[goal.value];
                return (
                  <label
                    key={goal.value}
                    className="relative block cursor-pointer"
                  >
                    <input
                      type="radio"
                      value={goal.value}
                      className="peer sr-only"
                      {...register("goal")}
                    />
                    <span className="flex items-center gap-2.5 rounded-xl border border-charcoal/10 bg-alabaster px-3 py-2 text-xs font-bold transition-colors hover:border-gold/60 peer-checked:border-gold peer-checked:bg-gold-soft peer-focus-visible:ring-2 peer-focus-visible:ring-gold/40">
                      {GoalIcon && (
                        <GoalIcon
                          aria-hidden="true"
                          className="size-4 shrink-0 text-gold-dark"
                        />
                      )}
                      {goal.label}
                    </span>
                  </label>
                );
              })}
              {goalError && (
                <p
                  id="plan-goal-error"
                  role="alert"
                  className="text-[11px] font-medium text-red-600"
                >
                  {goalError}
                </p>
              )}
            </fieldset>
            <Button
              type="submit"
              size="sm"
              disabled={request.submitting}
              className="w-full"
            >
              {request.submitting
                ? requestingLabel
                : charges
                  ? `${requestLabel} · ${currency} ${formatPrice(nutritionist.rate)}`
                  : requestLabel}
            </Button>
            {charges && (
              <p className="text-[10px] leading-relaxed text-muted">
                {paidNote}
              </p>
            )}
            <FormAlert
              status={request.errorMessage ? "error" : "idle"}
              message={request.errorMessage}
            />
          </form>
        )}
      </PanelCard>
    </Reveal>
  );
}
