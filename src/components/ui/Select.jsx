// Import the dropdown arrow icon.
import { MdExpandMore } from "react-icons/md";
// Import the shared field wrapper.
import FieldShell from "./FieldShell";
// Import the class merging helper.
import { cn } from "../../utils/cn";

// Native select with softly rounded corners and an optional leading icon, compatible with react-hook-form.
export default function Select({
  id,
  label,
  error,
  hint,
  icon: Icon,
  options,
  className,
  ...props
}) {
  // Render the label, icons and native select inside the shared wrapper.
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} className={className}>
      <div className="relative">
        {/* Decorative icon placed inside the left edge of the field. */}
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gold-dark"
          />
        )}
        <select
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={[hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined}
          className={cn(
            "h-8 w-full appearance-none rounded-md border border-charcoal/15 bg-white pr-8 text-xs text-charcoal transition-colors hover:border-gold/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30",
            Icon ? "pl-8" : "pl-3",
            error &&
              "border-red-400 hover:border-red-400 focus:border-red-400 focus:ring-red-200",
          )}
          {...props}
        >
          {/* Render every option provided by the data file. */}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {/* Decorative dropdown arrow on the right edge. */}
        <MdExpandMore
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted"
        />
      </div>
    </FieldShell>
  );
}
