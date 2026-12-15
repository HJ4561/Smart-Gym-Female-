// Import the router link used for the join action.
import { Link } from "react-router-dom";
// Import icons.
import { MdSchedule } from "react-icons/md";
// Import shared pieces.
import SmartImage from "../ui/SmartImage";
import Reveal from "../ui/Reveal";
// Import helpers and constants.
import { cn } from "../../utils/cn";
import { ROUTES } from "../../constants/routes";

// Largest stagger step applied to the cards, so cards far down the track do not wait for a long time.
const MAX_STAGGER_STEPS = 5;

// Compact program card used inside the home page carousel; the cards rise into the middle of the track and then spread to their own places.
export default function ProgramCard({ program, joinLabel, index = 0 }) {
  // The icon component is stored in the data file, so it is renamed to a capitalised variable for JSX.
  const { icon: Icon } = program;
  // Render the photo, the category badge, the text and the action row. The width shows a peek of the next card on phones and fits exactly 3 or 4 cards on larger screens.
  return (
    <Reveal
      from="gather"
      observeParent
      delay={Math.min(index, MAX_STAGGER_STEPS) * 0.1}
      className="flex w-[62%] shrink-0 snap-start sm:w-[calc((100%_-_1.5rem)/3)] lg:w-[calc((100%_-_2.25rem)/4)]"
    >
      <article className="group flex w-full flex-col overflow-hidden rounded-2xl bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0">
        {/* Fixed aspect ratio keeps every photo the same shape on all screen sizes. */}
        <div className="relative aspect-[5/4] overflow-hidden">
          {/* The focal point of each photo is stored with its data so the subject is never cropped away. */}
          <SmartImage
            src={program.image}
            alt={program.alt}
            className={cn(
              "transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none",
              program.imagePosition,
            )}
          />
          <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-charcoal">
            {program.level}
          </span>
        </div>

        <div className="relative flex flex-1 flex-col gap-1.5 px-3 pb-3 pt-3">
          {/* Round icon badge that overlaps the edge between the photo and the text. */}
          <span
            aria-hidden="true"
            className="absolute -top-4 right-3 grid size-8 place-items-center rounded-full bg-gold text-charcoal shadow-gold ring-4 ring-white transition-colors duration-300 group-hover:bg-charcoal group-hover:text-gold"
          >
            <Icon className="size-4" />
          </span>

          <h3 className="pr-9 text-sm font-bold leading-snug">{program.title}</h3>
          <p className="text-[11px] leading-4 text-muted">
            {program.description}
          </p>

          {/* Footer with the class length and the join link, separated by a thin divider. */}
          <div className="mt-auto flex items-center justify-between gap-2 border-t border-charcoal/10 pt-2.5">
            <span className="flex items-center gap-1 text-[11px] font-semibold text-charcoal/80">
              <MdSchedule
                aria-hidden="true"
                className="size-3.5 text-gold-deep"
              />
              {program.duration}
            </span>
            <Link
              to={ROUTES.SERVICES}
              aria-label={`${joinLabel} ${program.title}`}
              className="inline-flex h-6 items-center rounded-full bg-gold-soft px-3.5 text-[11px] font-bold text-charcoal transition-colors hover:bg-gold"
            >
              {joinLabel}
            </Link>
          </div>
        </div>
      </article>
    </Reveal>
  );
}
