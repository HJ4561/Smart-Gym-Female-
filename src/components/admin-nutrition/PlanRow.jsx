// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import InitialsBadge from '../admin-shared/InitialsBadge';
import RowActionsMenu from '../admin-shared/RowActionsMenu';
// Import texts and helpers.
import { adminNutritionText } from '../../data/admin/nutrition';
import { getPlanTone } from '../../utils/buildAdminNutritionPlanModel';
import { formatSessionMoment } from '../../utils/formatSessionMoment';
import { formatPrice } from '../../utils/formatPrice';
import { humanizeCode } from '../../utils/humanizeCode';
// Import the shared table styles.
import { tableRowClass } from '../../constants/tableStyles';

// Pill with the goal of the plan and a small gold dot.
function GoalPill({ goal }) {
  if (!goal) return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-2.5 py-1 text-[10px] font-semibold">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-gold-dark" />
      {goal}
    </span>
  );
}

// Targets of the plan: calories and the split of protein, carbohydrates and fat; a dash stands for every figure that is not known.
function Targets({ plan }) {
  // Read the unit label and the dash.
  const { kcalLabel, emptyValue } = adminNutritionText.table;
  const grams = (value) => (value === null ? emptyValue : `${value}g`);
  const hasMacros = plan.protein !== null || plan.carbs !== null || plan.fats !== null;
  return (
    <>
      <p className="whitespace-nowrap">
        {plan.calories === null ? (
          <span className="text-muted">{emptyValue}</span>
        ) : (
          <>
            <span className="font-bold">{plan.calories.toLocaleString('en-US')}</span> <span className="text-muted">{kcalLabel}</span>
          </>
        )}
      </p>
      <p className="text-[10px] text-muted">{hasMacros ? `P ${grams(plan.protein)} · C ${grams(plan.carbs)} · F ${grams(plan.fats)}` : emptyValue}</p>
    </>
  );
}

// Price of the plan: the amount in riyals, or "Free" while the price is zero.
function PlanPrice({ plan }) {
  // Read the texts of the price.
  const { currency, freeLabel } = adminNutritionText.table;
  return <span className="whitespace-nowrap font-semibold">{plan.price > 0 ? `${currency} ${formatPrice(plan.price)}` : freeLabel}</span>;
}

// Review state of the plan: a warning pill for starter targets that nobody has reviewed yet, or a positive pill with the moment of the review on the gym clock.
function ReviewState({ plan }) {
  // Read the texts of the pills.
  const { reviewedLabel, starterTargets } = adminNutritionText.table;
  if (!plan.reviewedAt) return <StatusPill tone="warning">{starterTargets}</StatusPill>;
  return (
    <div className="flex flex-col items-start gap-0.5">
      <StatusPill tone="success">{reviewedLabel}</StatusPill>
      <span className="text-[10px] text-muted">{formatSessionMoment(plan.reviewedAt) || plan.reviewedAt}</span>
    </div>
  );
}

// Moment at which the member requested the plan, on the gym clock; a dash stands for an unknown moment.
function RequestedMoment({ plan }) {
  // Read the dash.
  const { emptyValue } = adminNutritionText.table;
  const moment = formatSessionMoment(plan.requestedAt);
  return <span className="whitespace-nowrap font-semibold">{moment || emptyValue}</span>;
}

// Status pill of the plan: active is positive, a status that mentions a review or waits for payment is a warning and any other status is neutral.
function PlanStatus({ plan }) {
  // Read the pill definitions of the known statuses.
  const { statuses } = adminNutritionText;
  if (!plan.status) return null;
  const label = plan.awaitingPayment ? statuses.awaitingPayment.label : plan.status === 'active' ? statuses.active.label : humanizeCode(plan.status);
  return <StatusPill tone={getPlanTone(plan.status)}>{label}</StatusPill>;
}

// Three-dot menu with the action that opens the plan editor and the action that opens the InBody log of the member.
function PlanActions({ plan, onOpen, onInbody }) {
  // Read the labels and icons of the actions.
  const { openLabel, openIcon, inbodyLabel, inbodyIcon } = adminNutritionText.table;
  const items = [
    { key: 'open', ariaLabel: `${openLabel} ${plan.memberName}`, label: openLabel, icon: openIcon, onSelect: () => onOpen(plan) },
    plan.memberId !== null && { key: 'inbody', ariaLabel: `${inbodyLabel} ${plan.memberName}`, label: inbodyLabel, icon: inbodyIcon, onSelect: () => onInbody(plan) },
  ];
  return (
    <div className="flex justify-end">
      <RowActionsMenu name={plan.memberName} items={items} />
    </div>
  );
}

// One nutrition plan, rendered as a table row on tablets and desktops and as a card on phones.
export default function PlanRow({ plan, variant, onOpen, onInbody }) {
  // Read the texts of the row.
  const { noNutritionist, requestedLabel } = adminNutritionText.table;

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-start gap-2.5">
          <InitialsBadge name={plan.memberName} />
          <div className="min-w-0 flex-1">
            <p className="text-[10.5px] font-bold">{plan.memberName}</p>
            <p className="break-all text-muted">{plan.memberEmail}</p>
          </div>
          <PlanStatus plan={plan} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <GoalPill goal={plan.goalLabel} />
          <div className="text-right">
            <Targets plan={plan} />
          </div>
        </div>
        <p className="flex flex-wrap items-center justify-between gap-2 text-muted">
          <span>{plan.nutritionistName || noNutritionist}</span>
          <PlanPrice plan={plan} />
        </p>
        <p className="flex flex-wrap items-center justify-between gap-2 text-muted">
          <span>{requestedLabel}</span>
          <RequestedMoment plan={plan} />
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ReviewState plan={plan} />
          <PlanActions plan={plan} onOpen={onOpen} onInbody={onInbody} />
        </div>
      </li>
    );
  }

  // Render a table row for larger screens.
  return (
    <tr className={tableRowClass}>
      <td className="py-1.5 pl-3 pr-2">
        <div className="flex items-center gap-2.5">
          <InitialsBadge name={plan.memberName} />
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold">{plan.memberName}</p>
            <p className="break-all text-muted">{plan.memberEmail}</p>
          </div>
        </div>
      </td>
      <td className="px-2 py-1.5">
        <p className="font-bold">{plan.nutritionistName || noNutritionist}</p>
      </td>
      <td className="px-2 py-1.5">
        <GoalPill goal={plan.goalLabel} />
      </td>
      <td className="px-2 py-1.5">
        <Targets plan={plan} />
      </td>
      <td className="px-2 py-1.5">
        <PlanPrice plan={plan} />
      </td>
      <td className="px-2 py-1.5">
        <RequestedMoment plan={plan} />
      </td>
      <td className="px-2 py-1.5">
        <ReviewState plan={plan} />
      </td>
      <td className="px-2 py-1.5">
        <PlanStatus plan={plan} />
      </td>
      <td className="py-1.5 pl-2 pr-3">
        <PlanActions plan={plan} onOpen={onOpen} onInbody={onInbody} />
      </td>
    </tr>
  );
}
