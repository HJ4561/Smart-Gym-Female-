// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import FormAlert from "../ui/FormAlert";
import PanelCard from "../member-shared/PanelCard";
import ProgressMeter from "../member-shared/ProgressMeter";
import MealForm from "./MealForm";
import MealListItem from "./MealListItem";
// Import the hook, texts and helpers.
import { useMealLog } from "../../hooks/useMealLog";
import { nutritionText } from "../../data/member/nutrition";
import { formatPrice } from "../../utils/formatPrice";
import { formatRelativeTime } from "../../utils/formatRelativeTime";
import { formatReviewDate } from "../../utils/buildNutritionModel";

// Share of a target that is reached, as a percentage; a target of zero or less has no percentage.
function percentOf(consumed, target) {
  return target > 0 ? Math.round((consumed / target) * 100) : null;
}

// Card with the daily calorie target, one card per macro, the logged meals and the meal form.
export default function MacroTracker({ plan, summary, meals, onChanged }) {
  // Read the texts and icons of the card.
  const {
    eyebrow,
    title,
    target,
    rows,
    percentLabel,
    leftSuffix,
    overSuffix,
    starter,
    note,
  } = nutritionText.macros;
  const {
    title: mealsTitle,
    lastLoggedPrefix,
    emptyMessage,
    logLabel,
    logIcon: LogIcon,
  } = nutritionText.meals;
  const NoteIcon = note.icon;
  // Get the form state and the actions of the meal log.
  const log = useMealLog({ onChanged });
  const { consumed, targets } = summary;

  // The target block fills with the calories eaten; without a target the bar stays out and a full bar means the target is reached.
  const hasCalorieTarget = targets.calories > 0;
  const calorieProgress = hasCalorieTarget
    ? Math.min(100, Math.round((consumed.calories / targets.calories) * 100))
    : 0;
  const kcalLeft = Math.round(targets.calories - consumed.calories);
  // The starter message shows while a plan that is already active waits for the review of its specialist.
  const showStarter =
    Boolean(plan) &&
    !plan.awaitingPayment &&
    !formatReviewDate(plan.reviewedAt);
  // The newest meal decides the "last logged" text.
  const lastLoggedMinutes = meals.length
    ? Math.min(...meals.map((meal) => meal.minutesAgo))
    : null;

  // Render the heading, the ring, the macro bars, the meals and the note.
  return (
    <Reveal from="right" distance={50} duration={0.7}>
      <PanelCard
        id="log-meal"
        className="flex scroll-mt-20 flex-col gap-2.5 border-t-4 border-gold"
      >
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
            {eyebrow}
          </p>
          <h2 className="text-lg font-extrabold leading-tight">{title}</h2>
          {showStarter && (
            <p className="mt-1 text-[11px] font-semibold leading-snug text-gold-deep">
              {starter.text(plan.nutritionistName || starter.fallbackName)}
            </p>
          )}
        </div>

        {/* Daily calorie target. */}
        <div className="flex flex-col gap-1.5 rounded-xl bg-gold-soft px-3 py-2.5">
          <p className="flex items-baseline justify-between gap-2 text-[10px] font-bold uppercase tracking-wider">
            <span className="text-muted">{target.label}</span>
            {plan?.goalLabel && (
              <span className="text-right text-gold-deep">
                {plan.goalLabel}
              </span>
            )}
          </p>
          {hasCalorieTarget ? (
            <>
              <p className="text-xl font-extrabold leading-none">
                {formatPrice(targets.calories)}{" "}
                <span className="text-[11px] font-semibold text-muted">
                  {target.unit}
                </span>
              </p>
              <ProgressMeter
                value={calorieProgress}
                label={target.progressLabel}
              />
              <p className="flex items-baseline justify-between gap-2 text-[11px] text-muted">
                <span>
                  {formatPrice(consumed.calories)} {target.consumedSuffix}
                </span>
                <span className="font-bold text-charcoal">
                  {formatPrice(Math.abs(kcalLeft))}{" "}
                  {kcalLeft >= 0 ? target.leftSuffix : target.overSuffix}
                </span>
              </p>
            </>
          ) : (
            <p className="text-[11px] text-muted">
              {formatPrice(consumed.calories)} {target.consumedSuffix} ·{" "}
              {target.noTarget}
            </p>
          )}
        </div>

        {/* One card per value with its own bar; a value without a target shows the eaten amount only. */}
        <ul className="grid grid-cols-2 gap-1.5">
          {rows.map((row) => {
            const percent = percentOf(consumed[row.id], targets[row.id]);
            const left = Math.round(targets[row.id] - consumed[row.id]);
            return (
              <li
                key={row.id}
                className="flex min-w-0 flex-col gap-1 rounded-xl bg-alabaster px-2.5 py-2"
              >
                <p className="flex flex-wrap items-baseline justify-between gap-x-2 text-[10px]">
                  <span className="text-xs font-extrabold">{row.label}</span>
                  <span className="text-muted">
                    <span className="font-semibold text-charcoal">
                      {formatPrice(consumed[row.id])}
                    </span>
                    {percent !== null
                      ? ` / ${formatPrice(targets[row.id])} ${row.unit}`
                      : ` ${row.unit}`}
                  </span>
                </p>
                <ProgressMeter
                  value={percent === null ? 0 : Math.min(100, percent)}
                  label={row.label}
                />
                {percent !== null && (
                  <p className="flex items-baseline justify-between gap-2 text-[9px] font-bold uppercase tracking-wider text-muted">
                    <span>{percentLabel(percent)}</span>
                    <span>
                      {formatPrice(Math.abs(left))}{" "}
                      {left >= 0 ? leftSuffix : overSuffix}
                    </span>
                  </p>
                )}
              </li>
            );
          })}
        </ul>

        {/* Logged meals. */}
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-extrabold">
              {mealsTitle} ({meals.length})
            </h3>
            {lastLoggedMinutes !== null && (
              <span className="text-[10px] text-muted">
                {lastLoggedPrefix} {formatRelativeTime(lastLoggedMinutes)}
              </span>
            )}
          </div>
          <div aria-live="polite" className="mt-1.5">
            {meals.length === 0 ? (
              <p className="rounded-xl bg-alabaster p-2.5 text-center text-[11px] text-muted">
                {emptyMessage}
              </p>
            ) : (
              <ul className="flex max-h-36 flex-col gap-1.5 overflow-y-auto pr-0.5">
                {meals.map((meal) => (
                  <MealListItem
                    key={meal.id}
                    meal={meal}
                    onRemove={log.remove}
                    removing={log.removingId === meal.id}
                  />
                ))}
              </ul>
            )}
          </div>
          <FormAlert
            status={log.errorMessage ? "error" : "idle"}
            message={log.errorMessage}
            className="mt-2"
          />
        </div>

        {/* The button opens the meal form in a dialog. */}
        <Button
          type="button"
          size="sm"
          onClick={() => log.setFormOpen(true)}
          icon={<LogIcon aria-hidden="true" />}
          className="w-full"
        >
          {logLabel}
        </Button>
        {log.formOpen && (
          <MealForm
            form={log.form}
            onSubmit={log.onSubmit}
            onCancel={() => log.setFormOpen(false)}
            submitting={log.submitting}
          />
        )}

        <p className="flex items-start gap-2 rounded-xl bg-gold-soft/50 px-2.5 py-2 text-[10px] leading-relaxed">
          <NoteIcon
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-gold-dark"
          />
          <span>{note.text}</span>
        </p>
      </PanelCard>
    </Reveal>
  );
}
