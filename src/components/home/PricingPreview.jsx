// Import icons.
import { MdArrowForward } from "react-icons/md";
// Import shared pieces.
import Container from "../ui/Container";
import Button from "../ui/Button";
import Reveal from "../ui/Reveal";
import SectionHeading from "../shared/SectionHeading";
import PlansGrid from "../shared/PlansGrid";
// Import data.
import { homePricing } from "../../data/home";

// Number of months used for the prices of the preview: the monthly rate.
const PREVIEW_MONTHS = 1;

// Short pricing overview with the first plans loaded from the API and a button that opens the full plan list.
export default function PricingPreview() {
  // Render the heading, the top right button and the plan cards.
  return (
    <section
      data-guide="pricing"
      aria-labelledby="pricing-title"
      className="py-6 md:py-8"
    >
      <Container className="relative">
        {/* Button above the heading on phones and pinned to the top right corner from tablets upwards. */}
        <Reveal
          from="right"
          className="mb-3 flex justify-end md:absolute md:right-6 md:top-0 md:z-10 md:mb-0"
        >
          <Button
            to={homePricing.viewAllTo}
            variant="soft"
            size="sm"
            data-mascot="pricing-link"
            icon={<MdArrowForward aria-hidden="true" />}
          >
            {homePricing.viewAllLabel}
          </Button>
        </Reveal>
        <SectionHeading
          id="pricing-title"
          tag={homePricing.tag}
          title={homePricing.title}
          highlight={homePricing.highlight}
          subtitle={homePricing.subtitle}
          className="mb-4"
        />
        <PlansGrid months={PREVIEW_MONTHS} limit={homePricing.visiblePlans} />
      </Container>
    </section>
  );
}
