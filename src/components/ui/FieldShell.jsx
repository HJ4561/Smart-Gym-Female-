// Import the class merging helper.
import { cn } from "../../utils/cn";
import { t as tr } from '../../i18n/translate';

// Shared wrapper that renders a label, the control and an accessible error message.
export default function FieldShell({
  id,
  label,
  optional,
  error,
  hint,
  counter,
  className,
  children,
}) {
  // Render the label above the control and the validation error below it.
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      {label && (
        <label htmlFor={id} className="text-[11px] font-semibold text-charcoal">
          {label}
          {/* Mark optional fields so visitors know they can skip them. */}
          {optional && (
            <span className="ms-1 font-normal text-muted">{tr("(Optional)")}</span>
          )}
        </label>
      )}
      {children}
      {/* Tell visitors what a valid value looks like before they type it. */}
      {hint && (
        <p id={`${id}-hint`} className="text-[10px] text-muted">
          {hint}
        </p>
      )}
      {/* Show how much of the allowed length is used. */}
      {counter && <p className="text-right text-[10px] text-muted">{counter}</p>}
      {/* Announce the validation message to assistive technology. */}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-[11px] font-medium text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}
