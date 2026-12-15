// Import React helpers.
import { useEffect, useRef, useState } from "react";
// Import the class merging helper and the shared texts.
import { cn } from "../../utils/cn";
import { filterToolbarText } from "../../data/filterToolbar";

// Classes of the two looks: both use a squared shape with softly rounded corners and a light gold border; the admin area adds a soft shadow.
const looks = {
  admin: {
    button: "size-9 border border-gold/40 bg-white shadow-card",
    field: "h-9 border border-gold/40 bg-white shadow-card",
    input: "text-xs",
  },
  member: {
    button: "size-8 border border-gold/40 bg-white",
    field: "h-8 border border-gold/40 bg-white",
    input: "text-xs",
  },
};

// Search that starts as a squared icon button; a click opens the field, and it folds back when it loses focus while empty.
// A field that holds text stays open, so a running search is never hidden.
export default function ExpandingSearch({
  value,
  onChange,
  placeholder,
  label,
  className,
  look = "admin",
  shortcut = false,
}) {
  // Read the icons and texts.
  const {
    searchIcon: SearchIcon,
    clearIcon: ClearIcon,
    clearSearchLabel,
    searchShortcut,
  } = filterToolbarText;
  // The field is open after a click or the shortcut, or while it holds text.
  const [open, setOpen] = useState(false);
  const expanded = open || value !== "";
  // Reference to the field, so the field can take focus as soon as it opens.
  const inputRef = useRef(null);
  const styles = looks[look];

  // Move the focus into the field whenever it opens.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Open the field with Ctrl+K or Cmd+K when the shortcut is enabled.
  useEffect(() => {
    if (!shortcut) return undefined;
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    // Remove the listener when the field unmounts.
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [shortcut]);

  // Render the round button while the field is folded.
  if (!expanded) {
    return (
      <button
        type="button"
        aria-label={label}
        aria-expanded="false"
        onClick={() => setOpen(true)}
        className={cn(
          "grid shrink-0 place-items-center rounded-lg text-gold-dark transition-colors hover:border-gold hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-gold",
          styles.button,
        )}
      >
        <SearchIcon aria-hidden="true" className="size-4" />
      </button>
    );
  }

  // Render the open field with its icon, an optional shortcut hint and the clear button.
  return (
    <div
      className={cn(
        "relative min-w-0 flex-1 animate-search-open sm:w-64 sm:flex-none",
        className,
      )}
    >
      <SearchIcon
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gold-dark"
      />
      <input
        ref={inputRef}
        type="text"
        enterKeyHint="search"
        maxLength={100}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={() => {
          if (value === "") setOpen(false);
        }}
        onKeyDown={(event) => {
          // Escape clears the text and folds the field.
          if (event.key === "Escape") {
            onChange("");
            setOpen(false);
            event.currentTarget.blur();
          }
        }}
        placeholder={placeholder}
        aria-label={label}
        className={cn(
          "w-full rounded-lg pl-9 pr-9 placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-gold/40",
          styles.field,
          styles.input,
        )}
      />
      {value ? (
        <button
          type="button"
          aria-label={clearSearchLabel}
          onClick={() => {
            // Keep the field open after clearing, even when it was only open because it held text.
            onChange("");
            setOpen(true);
            inputRef.current?.focus();
          }}
          className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-alabaster hover:text-charcoal"
        >
          <ClearIcon aria-hidden="true" className="size-4" />
        </button>
      ) : (
        shortcut && (
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md bg-alabaster px-1.5 py-0.5 text-[10px] font-semibold text-muted sm:block"
          >
            {searchShortcut}
          </kbd>
        )
      )}
    </div>
  );
}
