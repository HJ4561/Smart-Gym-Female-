// Import icons.
import { MdCheckCircle, MdFitnessCenter, MdSchedule } from 'react-icons/md';
// Import shared pieces.
import Container from '../ui/Container';
import Reveal from '../ui/Reveal';
import AsyncState from '../ui/AsyncState';
import SectionHeading from '../shared/SectionHeading';
// Import the data hook and helpers.
import { usePlans } from '../../hooks/usePlans';
import { describeSessionLimit } from '../../utils/planPricing';
import { getFeaturedPlanIndex } from '../../utils/planCardModel';
// Import the shared table styles.
import { tableHeadRowClass } from '../../constants/tableStyles';
import { cn } from '../../utils/cn';
// Import the texts of the section.
import { membershipComparison as comparison, plansStates } from '../../data/membership';
import { t as tr_ } from '../../i18n/translate';

// Collect every feature name of every plan once, keeping the order in which they first appear.
function collectFeatures(plans) {
  return [...new Set(plans.flatMap((plan) => plan.features))];
}

// Side-by-side feature comparison built from the plans returned by the API.
export default function ComparisonTable() {
  // Load the plans and track the request state.
  const { data: plans, loading, error, reload } = usePlans();
  // Work out the emphasised column and the list of feature rows once the plans are known.
  const featuredIndex = plans ? getFeaturedPlanIndex(plans) : -1;
  const features = plans ? collectFeatures(plans) : [];

  // Render the heading and a horizontally scrollable table.
  return (
    <section data-guide="compare" aria-labelledby="compare-title" className="bg-alabaster py-8 md:py-10">
      <Container>
        <SectionHeading id="compare-title" tag={comparison.tag} title={comparison.title} highlight={comparison.highlight} subtitle={comparison.subtitle} className="mb-5" />
        <AsyncState
          loading={loading}
          error={error}
          empty={plans?.length === 0}
          onRetry={reload}
          loadingLabel={plansStates.loading}
          errorMessage={plansStates.error}
          emptyMessage={plansStates.empty}
        >
          <Reveal className="overflow-x-auto rounded-3xl bg-white shadow-card">
            <table className="w-full min-w-[600px] text-left">
              <caption className="sr-only">{tr_("Comparison of membership plans")}</caption>
              <thead>
                <tr className={tableHeadRowClass}>
                  <th scope="col" className="rounded-l-md py-1.5 pl-3 pr-2">{comparison.featureColumnLabel}</th>
                  {plans?.map((plan, index) => (
                    <th key={plan.id} scope="col" className={cn('px-3 py-1.5 text-center', index === featuredIndex && 'bg-gold text-charcoal', index === plans.length - 1 && 'rounded-r-md')}>
                      {plan.display_name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* One row per feature: a check mark when the plan includes it. */}
                {features.map((feature) => (
                  <tr key={feature} className="border-t border-gold-soft/70 text-[11px]">
                    <th scope="row" className="py-1.5 pl-3 pr-2 text-left font-semibold">
                      <span className="flex items-center gap-2">
                        <MdFitnessCenter aria-hidden="true" className="size-3.5 shrink-0 text-gold-dark" />
                        {feature}
                      </span>
                    </th>
                    {plans.map((plan, index) => (
                      <td key={plan.id} className={cn('px-3 py-1.5 text-center text-muted', index === featuredIndex && 'bg-gold-soft/50')}>
                        {plan.features.includes(feature) ? (
                          <MdCheckCircle aria-label={tr_("Included")} className="mx-auto size-3.5 text-gold-deep" />
                        ) : (
                          <span aria-label={tr_("Not included")}>—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
                {/* Last row compares the longest single visit each plan allows. */}
                <tr className="border-t border-gold-soft/70 text-[11px]">
                  <th scope="row" className="py-1.5 pl-3 pr-2 text-left font-semibold">
                    <span className="flex items-center gap-2">
                      <MdSchedule aria-hidden="true" className="size-3.5 shrink-0 text-gold-dark" />
                      {comparison.visitRowLabel}
                    </span>
                  </th>
                  {plans?.map((plan, index) => (
                    <td key={plan.id} className={cn('px-3 py-1.5 text-center text-muted', index === featuredIndex && 'bg-gold-soft/50 font-bold text-charcoal')}>
                      {describeSessionLimit(plan.session_limit_minutes)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </Reveal>
        </AsyncState>
      </Container>
    </section>
  );
}
