// Import the class merging helper.
import { cn } from "../../utils/cn";

// Speech bubble of the mascot, drawn like a comic thought bubble: a soft rounded body with two small circles that lead to the mascot.
// While the mascot is "thinking" the bubble shows three pulsing dots instead of text.
// The bubble is always mounted so its size can be measured; it fades in and out instead of appearing and disappearing.
// The horizontal shift and the position of the circles are set by the movement hook through CSS variables on the wrapper.
export default function MascotBubble({ ref, text, mood, visible, isThinking }) {
  // Render the text or the dots, followed by the two leading circles.
  return (
    <div
      ref={ref}
      data-mood={mood}
      data-visible={visible}
      className={cn(
        "absolute bottom-full left-0 mb-4 w-max max-w-[min(15rem,calc(100vw-1rem))] translate-x-(--bubble-shift) origin-bottom rounded-2xl border border-sprout-dark/30 bg-white px-3 py-1.5 text-xs font-semibold leading-snug text-charcoal shadow-card",
        "scale-90 opacity-0 transition-[opacity,scale] duration-200 motion-reduce:transition-none",
        "group-data-[bubble=below]/mascot:top-full group-data-[bubble=below]/mascot:bottom-auto group-data-[bubble=below]/mascot:mt-4 group-data-[bubble=below]/mascot:mb-0 group-data-[bubble=below]/mascot:origin-top",
        "data-[visible=true]:scale-100 data-[visible=true]:opacity-100",
        "data-[mood=happy]:border-sprout-dark/60 data-[mood=shy]:border-pink-300 data-[mood=worried]:border-red-300 data-[mood=worried]:text-red-700",
      )}
    >
      {isThinking ? (
        <span className="flex h-4 items-center justify-center gap-1.5 px-2">
          <span className="size-1.5 animate-mascot-dot rounded-full bg-sprout-dark motion-reduce:animate-none" />
          <span className="size-1.5 animate-mascot-dot rounded-full bg-sprout-dark [animation-delay:0.18s] motion-reduce:animate-none" />
          <span className="size-1.5 animate-mascot-dot rounded-full bg-sprout-dark [animation-delay:0.36s] motion-reduce:animate-none" />
        </span>
      ) : (
        text
      )}
      {/* Larger leading circle, close to the bubble. */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute -bottom-[10px] left-(--bubble-tail) size-2.5 -translate-x-1/2 rounded-full border border-sprout-dark/30 bg-white",
          "group-data-[bubble=below]/mascot:top-[-10px] group-data-[bubble=below]/mascot:bottom-auto",
        )}
      />
      {/* Smaller leading circle, next to the mascot. */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute -bottom-[16px] left-(--bubble-tail) size-1.5 -translate-x-1/2 rounded-full border border-sprout-dark/30 bg-white",
          "group-data-[bubble=below]/mascot:top-[-16px] group-data-[bubble=below]/mascot:bottom-auto",
        )}
      />
    </div>
  );
}
