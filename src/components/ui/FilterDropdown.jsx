// Import React helpers.
import { useEffect, useRef, useState } from "react";
// Import the class merging helper and the shared texts.
import { cn } from "../../utils/cn";
import { filterToolbarText } from "../../data/filterToolbar";

// Classes of the two looks of the trigger button: a white pill with a light gold border that deepens on hover and when the filter is active.
const looks = {
  admin: "h-9 border border-gold/40 bg-white shadow-card",
  member: "h-8 border border-gold/40 bg-white",
};

// One filter: a button that shows its name and the chosen option and opens a list of options with a tick on the chosen one.
export default function FilterDropdown({
  label,
  value,
  options,
  onChange,
  active = false,
  look = "admin",
}) {
  // Read the icons.
  const { arrowIcon: ArrowIcon, checkIcon: CheckIcon } = filterToolbarText;
  // Whether the list is open, plus references to the wrapper and the trigger.
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const chosen = options.find((option) => option.value === value) ?? options[0];

  // Close the list when the visitor clicks or taps outside of it.
  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    // Remove the listener when the list closes.
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  // Escape closes the list and returns the focus to the trigger; the arrow keys move between the options.
  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = [...wrapperRef.current.querySelectorAll('[role="option"]')];
    const index = items.indexOf(document.activeElement);
    const next =
      event.key === "ArrowDown"
        ? (index + 1) % items.length
        : (index - 1 + items.length) % items.length;
    items[next]?.focus();
  };

  // Choose an option, close the list and put the focus back on the trigger.
  const choose = (next) => {
    onChange(next);
    setOpen(false);
    triggerRef.current?.focus();
  };

  // Render the trigger and, while it is open, the list of options.
  return (
    <div
      ref={wrapperRef}
      onKeyDown={handleKeyDown}
      className="relative w-full sm:w-auto"
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "flex w-full items-center gap-1.5 rounded-full pl-3 pr-2 text-xs transition-colors hover:border-gold hover:bg-gold-soft/40 focus-visible:outline-2 focus-visible:outline-gold sm:w-auto",
          looks[look],
          (active || open) && "border-gold bg-gold-soft/30",
        )}
      >
        <span className="font-bold">{label}</span>{" "}
        <span aria-hidden="true" className="h-3.5 w-px bg-charcoal/20" />
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-left font-semibold sm:max-w-40 sm:flex-none",
            active ? "text-gold-deep" : "text-muted",
          )}
        >
          {chosen?.label}
        </span>
        <ArrowIcon
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0 text-muted transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute left-0 top-full z-30 mt-1.5 max-h-64 w-full animate-menu-pop overflow-y-auto rounded-lg bg-white p-1 shadow-lg ring-1 ring-charcoal/10 sm:w-max sm:min-w-full sm:max-w-64"
        >
          {options.map((option) => {
            const selected = option.value === chosen?.value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => choose(option.value)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-xs transition-colors hover:bg-gold-soft/60 focus-visible:bg-gold-soft/60 focus-visible:outline-none",
                  selected
                    ? "bg-gold-soft/40 font-bold text-gold-deep"
                    : "font-semibold",
                )}
              >
                <span className="min-w-0">{option.label}</span>
                {selected && (
                  <CheckIcon aria-hidden="true" className="size-4 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
