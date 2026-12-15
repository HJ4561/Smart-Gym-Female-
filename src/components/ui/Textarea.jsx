// Import the shared field wrapper.
import FieldShell from "./FieldShell";
// Import the guard that restricts typing and checks the value live.
import { useFieldGuard } from "../../hooks/useFieldGuard";
// Import the class merging helper.
import { cn } from "../../utils/cn";

// Multi-line input with softly rounded corners, compatible with react-hook-form.
export default function Textarea({
  id,
  label,
  optional,
  required = !optional,
  error,
  hint,
  className,
  rule = "multiline",
  maxLength,
  onChange,
  onBlur,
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

  // Render the label and the textarea inside the shared wrapper.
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
      <textarea
        id={id}
        rows={3}
        aria-invalid={Boolean(message)}
        aria-describedby={describedBy}
        className={cn(
          "w-full resize-none rounded-md border border-charcoal/15 bg-white px-3 py-2 text-xs text-charcoal transition-colors placeholder:text-muted/60 hover:border-gold/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30",
          message &&
            "border-red-400 hover:border-red-400 focus:border-red-400 focus:ring-red-200",
        )}
        {...props}
        onChange={(event) => guard.handleChange(event, onChange)}
        onBlur={(event) => guard.handleBlur(event, onBlur)}
      />
    </FieldShell>
  );
}
