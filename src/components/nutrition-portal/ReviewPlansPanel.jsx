// Import the router link and the shared pieces.
import { Link } from 'react-router-dom';
import AsyncState from '../ui/AsyncState';
import PanelCard from '../member-shared/PanelCard';
import InitialsBadge from '../admin-shared/InitialsBadge';
// Import the texts and the address builder.
import { nutritionTodayText } from '../../data/nutritionPortal/today';
import { buildNutritionClientPath } from '../../constants/routes';

// Panel on the home page with the plans that wait for the nutritionist; each plan opens the page of its client.
export default function ReviewPlansPanel({ plans }) {
  // Read the texts of the panel.
  const { title, seeAllLabel, seeAllTo, loadingLabel, errorMessage, empty, openLabel, noGoal, limit } = nutritionTodayText.review;
  const items = (plans.data ?? []).slice(0, limit);

  // Render the heading with its link and the list or the empty message.
  return (
    <PanelCard className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-extrabold">{title}</h2>
        <Link to={seeAllTo} className="text-[11px] font-bold text-gold-dark hover:underline">
          {seeAllLabel}
        </Link>
      </div>
      <AsyncState loading={plans.loading} error={plans.error} onRetry={plans.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {items.length === 0 ? (
          <p className="text-[10.5px] text-muted sm:text-xs">{empty}</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {items.map((plan) => (
              <li key={plan.id} className="flex items-center gap-2.5 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
                <InitialsBadge name={plan.memberName} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{plan.memberName}</p>
                  <p className="truncate text-muted">{plan.goalLabel || noGoal}</p>
                </div>
                {plan.memberId !== null && (
                  <Link to={buildNutritionClientPath(plan.memberId)} aria-label={`${openLabel} ${plan.memberName}`} className="rounded-full bg-gold px-3 py-1 text-[10.5px] font-bold text-charcoal transition-colors hover:bg-gold-dark">
                    {openLabel}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </AsyncState>
    </PanelCard>
  );
}
