// Import React state used by the details toggle.
import { useState } from "react";
// Import icons.
import { MdAdd, MdSchedule } from "react-icons/md";
// Import shared pieces.
import SmartImage from "../ui/SmartImage";
import Button from "../ui/Button";
// Import helpers and constants.
import { cn } from "../../utils/cn";
import { ANCHORS } from "../../constants/routes";

// Photo proportions that repeat across the collection so neighbouring cards differ in height and the layout feels hand-placed; all proportions stay tall enough for the description overlay to fit.
const PHOTO_RATIOS = ["aspect-[4/5]", "aspect-[5/6]", "aspect-[6/7]"];

// Numbered collection card: a white card with a rounded photo, a large serif number cut into the photo corner, and the program facts below.
export default function ServiceCard({ program, index = 0 }) {
  // Featured programs get a gold outline and a gold badge.
  const { featured } = program;
  // Track whether the description overlay is open.
  const [open, setOpen] = useState(false);
  // Turn the zero-based position in the full collection into a two-digit label such as "01" or "09".
  const number = String(index + 1).padStart(2, "0");
  // Pick the photo proportion, wrapping around when there are more cards than proportions.
  const ratio = PHOTO_RATIOS[index % PHOTO_RATIOS.length];
  // Build a stable id that links the toggle button to the overlay it controls.
  const detailsId = `service-details-${program.id}`;

  // Render the white card, the photo with its overlays and the caption.
  return (
    <article
      className={cn(
        "group flex flex-col rounded-3xl bg-white p-1.5 shadow-card transition-all duration-300 motion-reduce:transition-none motion-safe:hover:-translate-y-1 hover:shadow-card-hover",
        featured && "ring-2 ring-gold",
      )}
    >
      {/* Photo block; it clips the image and the overlay to a rounded outline, and its bottom-left corner stays square because the numbered tab covers it. */}
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl rounded-bl-none bg-alabaster",
          ratio,
        )}
      >
        <SmartImage
          src={program.image}
          alt={program.alt}
          className="absolute inset-0 transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
        />
        {/* Soft dark wash that keeps the badge readable on bright photographs. */}
        <span
          aria-hidden="true"
          className="image-fade absolute inset-0 bg-charcoal/10"
        />
        {/* Category badge in the top-left corner; it leaves room for the toggle and wraps instead of being cut. */}
        <span
          className={cn(
            "absolute left-1.5 top-1.5 max-w-[calc(100%-2.75rem)] rounded-2xl px-2 py-0.5 text-[9px] font-bold leading-tight sm:text-[10px]",
            featured ? "bg-gold text-charcoal" : "bg-white/90 text-charcoal",
          )}
        >
          {program.badge}
        </span>
        {/* Large serif number cut into the bottom-left corner; the tab colour matches the white card behind the photo. */}
        <span
          aria-hidden="true"
          className="card-notch absolute bottom-0 left-0 z-10 h-8 min-w-11 px-2.5 font-display text-2xl font-semibold leading-none [--notch-color:#fff] [--notch-radius:0.75rem]"
        >
          {number}
        </span>
        {/* Description overlay; it stays hidden from everyone until the toggle is pressed. */}
        <div
          id={detailsId}
          className={cn(
            "scrollbar-none absolute inset-0 z-20 flex overflow-y-auto bg-charcoal px-3 pb-3 pt-10 transition-[opacity,visibility] duration-300 motion-reduce:transition-none",
            open ? "visible opacity-100" : "invisible opacity-0",
          )}
        >
          <p className="my-auto w-full text-center text-[10px] leading-snug text-white min-[400px]:text-[11px]">
            {program.description}
          </p>
        </div>
        {/* Round toggle in the top-right corner of the photo; it stays above the overlay so it can close it. */}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={detailsId}
          aria-label={
            open
              ? `Hide details of ${program.title}`
              : `Show details of ${program.title}`
          }
          onClick={() => setOpen((current) => !current)}
          className="absolute right-1.5 top-1.5 z-30 grid size-7 place-items-center rounded-full bg-white text-charcoal shadow-card transition-colors hover:bg-gold"
        >
          <MdAdd
            aria-hidden="true"
            className={cn(
              "size-4 transition-transform duration-300 motion-reduce:transition-none",
              open && "rotate-45",
            )}
          />
        </button>
      </div>

      {/* Caption with the title, the coach, the session facts and the booking button. */}
      <div className="flex flex-1 flex-col gap-1.5 px-1 pb-0.5 pt-2">
        <h3 className="text-xs font-extrabold leading-snug text-charcoal">
          {program.title}
        </h3>
        <p className="text-[10px] leading-tight text-muted">
          {program.coachRole}{" "}
          <span className="font-bold text-charcoal">{program.coach}</span>
        </p>
        <div className="flex flex-wrap gap-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-1.5 py-0.5 text-[9px] font-bold">
            <MdSchedule aria-hidden="true" className="size-2.5" />
            {program.duration}
          </span>
          <span className="rounded-full bg-gold-soft px-1.5 py-0.5 text-[9px] font-bold">
            {program.level}
          </span>
        </div>
        <Button
          to={ANCHORS.BOOKING_FORM}
          data-mascot="service-book"
          variant={featured ? "dark" : "primary"}
          size="xs"
          className="mt-0.5 w-full"
          aria-label={`Book ${program.title}`}
        >
          Book Now
        </Button>
      </div>
    </article>
  );
}
