// Import data.
import Reveal from "../ui/Reveal";
import { contactChips } from "../../data/contact";
// Import the class merging helper.
import { cn } from "../../utils/cn";

// Static flag outline: a rectangle whose free edge ends in a swallow-tail notch (kept for reduced-motion users).
const flagShape =
  "[clip-path:polygon(0_0,100%_0,calc(100%_-_8px)_50%,100%_100%,0_100%)]";

// Animation offsets so neighbouring flags move out of phase, like cloth in a breeze.
const waveOffsets = [
  "[animation-delay:0s]",
  "[animation-delay:-0.5s]",
  "[animation-delay:-1s]",
  "[animation-delay:-1.5s]",
  "[animation-delay:-2s]",
  "[animation-delay:-2.5s]",
  "[animation-delay:-3s]",
  "[animation-delay:-3.5s]",
];

// Single flag-shaped chip; it becomes a link when the item has an href.
function FlagChip({ icon: Icon, caption, value, href, offset }) {
  // Build the shared look of the chip, including the fluttering edge.
  const classes = cn(
    "flex w-fit max-w-full items-center gap-1.5 bg-gold py-1 pl-1 pr-5 text-charcoal animate-flag-flutter motion-reduce:animate-none",
    flagShape,
    offset,
    // Links get a hover brightness and a visible keyboard focus ring drawn inside the clipped shape.
    href &&
      "transition-[filter] duration-200 hover:brightness-105 focus-visible:outline-charcoal focus-visible:-outline-offset-4",
  );
  // Render the icon tile and the two lines of text.
  const content = (
    <>
      <span className="grid size-6 shrink-0 place-items-center rounded-md bg-charcoal text-gold">
        <Icon aria-hidden="true" className="size-3.5" />
      </span>
      <span className="min-w-0">
        <span className="block text-[8px] font-bold uppercase tracking-wider text-charcoal/70">
          {caption}
        </span>
        <span className="block break-words text-[11px] font-extrabold leading-tight">
          {value}
        </span>
      </span>
    </>
  );

  // Open web links in a new tab and keep tel: and mailto: links in the same tab.
  if (href) {
    const isWeb = href.startsWith("http");
    return (
      <a
        href={href}
        className={classes}
        {...(isWeb ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
      </a>
    );
  }
  // Plain information chip.
  return <div className={classes}>{content}</div>;
}

// Straight flagpole with a flag-shaped contact chip tied to it by a wire at every level.
export default function ContactChipsTimeline() {
  // Render the panel with the pole, the wires and the waving flags.
  return (
    <div className="flex min-w-0 items-center rounded-2xl bg-cream/70 p-3 sm:p-4 lg:justify-center">
      <ol
        aria-label={contactChips.label}
        className="relative flex min-w-0 flex-col gap-2 py-4"
      >
        {/* Straight pole running along the whole list. */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-2 rounded-full bg-linear-to-r from-charcoal via-[#4d4d4d] to-charcoal"
        />
        {/* Gold ball fixed on top of the pole. */}
        <span
          aria-hidden="true"
          className="absolute left-1 top-0 size-4 -translate-x-1/2 -translate-y-1/3 rounded-full bg-linear-to-br from-[#f1d26f] to-gold-deep shadow-gold"
        />
        {/* Solid foot at the bottom of the pole. */}
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-1 h-2 w-8 -translate-x-1/2 translate-y-1/2 rounded-full bg-charcoal"
        />

        {/* One wire and one waving flag per contact detail. */}
        {contactChips.items.map((item, index) => (
          <Reveal
            as="li"
            key={item.caption}
            from="right"
            delay={index * 0.12}
            className="relative flex min-w-0 items-center pl-2"
          >
            {/* Ring that clamps the wire around the pole. */}
            <span
              aria-hidden="true"
              className="absolute left-1 top-1/2 z-10 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-charcoal bg-gold"
            />
            {/* Thin wire that carries the flag. */}
            <span
              aria-hidden="true"
              className="h-0.5 w-4 shrink-0 bg-charcoal/70"
            />
            <div
              className={cn(
                "min-w-0 origin-left drop-shadow-md animate-flag-wave motion-reduce:animate-none",
                waveOffsets[index % waveOffsets.length],
              )}
            >
              <FlagChip
                {...item}
                offset={waveOffsets[index % waveOffsets.length]}
              />
            </div>
          </Reveal>
        ))}
      </ol>
    </div>
  );
}
