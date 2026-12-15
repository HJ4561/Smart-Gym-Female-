// Import the pricing helpers.
import {
  PLAN_CURRENCY,
  describePeriod,
  describeSessionLimit,
  getAnnualSavingPercent,
  getPlanPrice,
} from './planPricing';
// Import the join route builder.
import { buildJoinPath } from '../constants/routes';
import { t as tr } from '../i18n/translate';

// Convert a plan returned by the API into the shape the shared PlanCard component renders.
export function toPlanCardModel(plan, months) {
  // Annual pricing applies from 12 months; mention the saving only then.
  const saving = months >= 12 ? getAnnualSavingPercent(plan) : 0;
  return {
    id: plan.id,
    name: plan.display_name,
    description: plan.description,
    currency: PLAN_CURRENCY,
    price: getPlanPrice(plan, months),
    period: describePeriod(months),
    saving: saving ? tr(`Save ${saving}% compared with monthly`) : undefined,
    // Backend features followed by the visit length rule of the plan.
    features: [
      ...plan.features.map((text) => ({ text })),
      { text: describeSessionLimit(plan.session_limit_minutes) },
    ],
    ctaLabel: tr('Join Now'),
    ctaTo: buildJoinPath({ planId: plan.id, months }),
  };
}

// Index of the plan emphasised in the grid: the middle plan when there are three or more, otherwise none.
export function getFeaturedPlanIndex(plans) {
  return plans.length >= 3 ? Math.floor(plans.length / 2) : -1;
}
