// Import React state.
import { useState } from "react";
// Import shared pieces.
import Container from "../ui/Container";
import Reveal from "../ui/Reveal";
import PlansGrid from "../shared/PlansGrid";
import BillingToggle from "./BillingToggle";
// Import data.
import { membershipPlans } from "../../data/membership";
import { t as tr } from '../../i18n/translate';

// Billing toggle followed by the plan cards loaded from the API; the selected period decides the price on every card.
export default function PlansSection() {
  // Track which billing period is selected.
  const [cycleId, setCycleId] = useState(membershipPlans.defaultCycle);
  // Look up the number of months of the selected period.
  const { months } = membershipPlans.cycles.find(
    (cycle) => cycle.id === cycleId,
  );

  // Render the toggle, the promise text and the cards.
  return (
    <section
      id="plans"
      data-guide="plans"
      aria-label={tr("Membership plans")}
      className="scroll-mt-20 py-6 md:py-8"
    >
      <Container>
        {/* Toggle and promise text stacked closely above the cards. */}
        <Reveal
          from="down"
          className="mb-6 flex flex-col items-center gap-1.5 text-center"
        >
          <BillingToggle
            cycles={membershipPlans.cycles}
            value={cycleId}
            onChange={setCycleId}
          />
          <p className="text-[10px] text-muted sm:text-[11px]">
            {membershipPlans.promise}
          </p>
        </Reveal>
        <PlansGrid months={months} />
      </Container>
    </section>
  );
}
