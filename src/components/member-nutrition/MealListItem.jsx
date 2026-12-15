// Import shared pieces.
import StatusPill from "../member-shared/StatusPill";
// Import the texts and the helpers.
import { nutritionText } from "../../data/member/nutrition";
import { formatPrice } from "../../utils/formatPrice";
import { formatRelativeTime } from "../../utils/formatRelativeTime";

// One logged meal: icon of the meal type, label, name, macros, calories, the time it was logged and a button that removes it.
export default function MealListItem({ meal, onRemove, removing }) {
  // Find the icon of the meal type; an unknown type falls back to the first one.
  const { types, removeLabel, removeIcon: RemoveIcon } = nutritionText.meals;
  const Icon = (types.find((type) => type.value === meal.type) ?? types[0])
    .icon;
  // A meal without a name is removed by the label of its type.
  const displayName = meal.name || meal.label;

  // Render the row.
  return (
    <li className="flex items-center gap-2.5 rounded-xl bg-alabaster p-2">
      <span
        aria-hidden="true"
        className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-base text-gold-dark"
      >
        <Icon />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[9px] font-bold uppercase tracking-wider text-gold-dark">
          {meal.label}
        </span>
        <span className="block truncate text-xs font-bold">{meal.name}</span>
        <span className="block text-[10px] text-muted">
          {formatPrice(meal.protein)}g P · {formatPrice(meal.carbs)}g C ·{" "}
          {formatPrice(meal.fats)}g F · {formatRelativeTime(meal.minutesAgo)}
        </span>
      </span>
      <StatusPill
        tone="neutral"
        className="bg-white normal-case tracking-normal"
      >
        {formatPrice(meal.calories)} kcal
      </StatusPill>
      <button
        type="button"
        onClick={() => onRemove(meal.id)}
        disabled={removing}
        aria-label={`${removeLabel} ${displayName}`}
        className="grid size-6 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-white hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RemoveIcon aria-hidden="true" className="size-4" />
      </button>
    </li>
  );
}
