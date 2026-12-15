// Import the shared field wrapper.
import FieldShell from "./FieldShell";
// Import the guard that restricts typing and checks the value live.
import { useFieldGuard } from "../../hooks/useFieldGuard";
// Import the class merging helper.
import { cn } from "../../utils/cn";

// Text input with softly rounded corners and an optional leading icon, compatible with react-hook-form.
export default function Input({
  id,
  label,
  optional,
  required = !optional,
  error,
  hint,
  icon: Icon,
  className,
  rule,
  maxLength,
  onChange,
  onBlur,
  onKeyDown,
  ...props
}) {
  // Guard that removes refused characters while typing and explains the reason.
  const guard = useFieldGuard({ rule, maxLength, required, value: props.value });
  // Message to show: the message of the owner of the form first, then the check made after the field was left.
  const message = error || guard.liveError;
  // Instruction under the field: the one given by the form first, then the one of the rule, which gives way to the message of an error.
  const helpText = hint || (message ? '' : guard.hint);
  // Ids of the instruction and of the message, so the control can point to them.
  const describedBy = [helpText ? `${id}-hint` : '', message ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;

  // Render the label, the icon and the input inside the shared wrapper.
  return (
    <FieldShell
      id={id}
      label={label}
      optional={optional}
      error={message}
      hint={helpText}
      counter={guard.counter}
      className={className}
    >
      <div className="relative">
        {/* Decorative icon placed inside the left edge of the field. */}
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gold-dark"
          />
        )}
        <input
          id={id}
          aria-invalid={Boolean(message)}
          aria-describedby={describedBy}
          className={cn(
            "h-8 w-full rounded-md border border-charcoal/15 bg-white pr-2.5 text-xs text-charcoal transition-colors placeholder:text-muted/60 hover:border-gold/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30",
            Icon ? "pl-8" : "pl-3",
            message &&
              "border-red-400 hover:border-red-400 focus:border-red-400 focus:ring-red-200",
          )}
          {...guard.attributes}
          {...(rule ? {} : { maxLength })}
          {...props}
          onChange={(event) => guard.handleChange(event, onChange)}
          onBlur={(event) => guard.handleBlur(event, onBlur)}
          onKeyDown={(event) => guard.handleKeyDown(event, onKeyDown)}
        />
      </div>
    </FieldShell>
  );
}
