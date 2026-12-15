// Import the expand and collapse icons.
import { MdAdd, MdRemove } from "react-icons/md";
// Import the class merging helper.
import { cn } from "../../utils/cn";
// Import the entrance animation.
import Reveal from "./Reveal";

// Single collapsible question and answer row; its strip slides in from alternating sides and then rests in place.
export default function AccordionItem({
  id,
  index = 0,
  question,
  answer,
  isOpen,
  onToggle,
}) {
  // Render the question button and the collapsible answer panel.
  return (
    <Reveal
      from={index % 2 === 0 ? "left" : "right"}
      className="rounded-xl bg-white shadow-card"
    >
      <h3>
        <button
          type="button"
          id={`${id}-button`}
          aria-expanded={isOpen}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left text-[13px] font-bold text-gold-deep"
        >
          {question}
          {/* Round gold indicator that switches between plus and minus. */}
          <span
            className={cn(
              "grid size-5 shrink-0 place-items-center rounded-full text-sm",
              isOpen ? "bg-gold text-charcoal" : "bg-gold-soft text-gold-dark",
            )}
          >
            {isOpen ? (
              <MdRemove aria-hidden="true" />
            ) : (
              <MdAdd aria-hidden="true" />
            )}
          </span>
        </button>
      </h3>
      {/* The answer region is only rendered while the row is expanded. */}
      {isOpen && (
        <div
          id={`${id}-panel`}
          role="region"
          aria-labelledby={`${id}-button`}
          className="px-3.5 pb-2.5"
        >
          <p className="text-xs leading-relaxed text-muted">{answer}</p>
        </div>
      )}
    </Reveal>
  );
}
