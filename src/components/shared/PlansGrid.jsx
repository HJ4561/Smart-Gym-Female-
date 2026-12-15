// Import shared pieces.
import Reveal from "../ui/Reveal";
import AsyncState from "../ui/AsyncState";
import PlanCard from "./PlanCard";
// Import the data hook and the helpers that convert API plans into card content.
import { usePlans } from "../../hooks/usePlans";
import {
  getFeaturedPlanIndex,
  toPlanCardModel,
} from "../../utils/planCardModel";
// Import the texts of the loading, error and empty states.
import { plansStates } from "../../data/membership";

// Grid of plan cards loaded from the API; the number of months decides the price shown on every card.
// When a limit is given, only that many plans are shown, starting from the first one.
export default function PlansGrid({ months, limit }) {
  // Load the plans and track the request state.
  const { data: plans, loading, error, reload } = usePlans();
  // Keep only the plans that should be displayed.
  const visiblePlans = limit ? plans?.slice(0, limit) : plans;
  // Work out which card is emphasised among the displayed plans.
  const featuredIndex = visiblePlans ? getFeaturedPlanIndex(visiblePlans) : -1;

  // Render the state placeholder or the cards.
  return (
    <AsyncState
      loading={loading}
      error={error}
      empty={plans?.length === 0}
      onRetry={reload}
      loadingLabel={plansStates.loading}
      errorMessage={plansStates.error}
      emptyMessage={plansStates.empty}
    >
      {/* Narrow, centred grid so the cards stay small on wide screens and stack on phones. */}
      <div className="mx-auto grid max-w-4xl items-stretch gap-3 md:grid-cols-3">
        {visiblePlans?.map((plan, index) => (
          <Reveal
            key={plan.id}
            from="gather"
            delay={index * 0.15}
            className="grid"
          >
            <PlanCard
              plan={toPlanCardModel(plan, months)}
              highlighted={index === featuredIndex}
              compact
            />
          </Reveal>
        ))}
      </div>
    </AsyncState>
  );
}
