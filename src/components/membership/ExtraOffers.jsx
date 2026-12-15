// Import shared pieces.
import Container from "../ui/Container";
import Reveal from "../ui/Reveal";
import SectionHeading from "../shared/SectionHeading";
// Import the card that displays a single offer.
import OfferCard from "./OfferCard";
// Import data.
import { membershipOffers } from "../../data/membership";

// Four flexible offers such as the free trial pass and the student discount.
export default function ExtraOffers() {
  // Render the heading and the four offer cards.
  return (
    <section data-guide="offers" aria-labelledby="offers-title" className="py-8 md:py-10">
      <Container>
        <SectionHeading
          id="offers-title"
          tag={membershipOffers.tag}
          title={membershipOffers.title}
          highlight={membershipOffers.highlight}
          subtitle={membershipOffers.subtitle}
          className="mb-5"
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {membershipOffers.items.map((offer, index) => (
            <Reveal key={offer.title} from="gather" delay={index * 0.12} className="grid">
              <OfferCard offer={offer} index={index} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
