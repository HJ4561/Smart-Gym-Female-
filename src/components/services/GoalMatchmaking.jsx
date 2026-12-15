// Import icons.
import { MdArrowForward } from "react-icons/md";
// Import shared pieces.
import Container from "../ui/Container";
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import SectionHeading from "../shared/SectionHeading";
// Import the class merging helper.
import { cn } from "../../utils/cn";
// Import data.
import { servicesGoals } from "../../data/services";

// Position based classes: the side cards lean slightly on large screens and the middle card is roomier.
const positionClasses = ["lg:-rotate-2", "", "lg:rotate-2"];

// Side from which every card enters: the outer cards come from the sides, the middle card rises from below.
const GOAL_ENTRANCES = ["left", "up", "right"];

// Three goal cards that recommend a class pairing; the button applies the matching program filter.
export default function GoalMatchmaking({ onSelectGoal }) {
  // Render the heading and the goal cards.
  return (
    <section data-guide="goals" aria-labelledby="goals-title" className="py-8 md:py-10">
      <Container>
        <SectionHeading
          id="goals-title"
          align="left"
          tag={servicesGoals.tag}
          title={servicesGoals.title}
          highlight={servicesGoals.highlight}
          subtitle={servicesGoals.subtitle}
          className="mb-5"
        />
        {/* Cards stack in one centred column on small screens and sit side by side with a wider middle card on large screens. */}
        <div className="mx-auto grid max-w-sm grid-cols-1 gap-4 lg:max-w-none lg:grid-cols-[1fr_1.12fr_1fr] lg:items-center lg:gap-6">
          {servicesGoals.items.map(
            (
              { icon: Icon, title, text, pairing, linkLabel, filter },
              index,
            ) => (
              // Wrapper that carries the soft shadow, so the shadow follows the organic outline of the card.
              <Reveal
                key={title}
                from={GOAL_ENTRANCES[index]}
                delay={index * 0.12}
                className={cn("drop-shadow-md", positionClasses[index])}
              >
                {/* Card surface clipped to the organic outline; the middle card gets extra vertical space. */}
                <article
                  className={cn(
                    "goal-card-shape flex flex-col items-center gap-2 bg-gold px-8 py-6 text-center text-charcoal lg:py-5",
                    index === 1 && "lg:py-10",
                  )}
                >
                  {/* Round badge that holds the goal icon. */}
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-charcoal text-gold">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  {/* Goal statement written from the member's point of view. */}
                  <h3 className="text-sm font-extrabold leading-snug">
                    {title}
                  </h3>
                  {/* Thin divider between the title and the description. */}
                  <span
                    aria-hidden="true"
                    className="h-px w-3/4 bg-charcoal/30"
                  />
                  {/* Short explanation of the goal. */}
                  <p className="text-xs leading-relaxed text-charcoal/80">
                    {text}
                  </p>
                  {/* Recommended class pairing. */}
                  <p className="text-xs font-bold">{pairing}</p>
                  {/* Action that applies the matching program filter and scrolls to the programs grid. */}
                  <Button
                    variant="dark"
                    size="sm"
                    data-mascot="goal-pick"
                    onClick={() => onSelectGoal(filter)}
                    icon={<MdArrowForward aria-hidden="true" />}
                    className="mt-auto"
                  >
                    {linkLabel}
                  </Button>
                </article>
              </Reveal>
            ),
          )}
        </div>
      </Container>
    </section>
  );
}
