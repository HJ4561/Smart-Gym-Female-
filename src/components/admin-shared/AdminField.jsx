// Import React helpers.
import { cloneElement, isValidElement } from 'react';
// Import the guard that restricts typing and checks the value live.
import { useFieldGuard } from '../../hooks/useFieldGuard';
// Import the class merging helper.
import { cn } from '../../utils/cn';

// Shared look of every text input, select and number input of the admin forms.
export const adminControlClass =
  'h-8 w-full rounded-md border border-charcoal/15 bg-white px-3 text-xs text-charcoal transition-colors placeholder:text-muted/60 hover:border-gold/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-red-400';

// Shared look of a multi-line text area of the admin forms.
export const adminTextareaClass =
  'w-full resize-none rounded-md border border-charcoal/15 bg-white px-3 py-2 text-xs text-charcoal transition-colors placeholder:text-muted/60 hover:border-gold/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-red-400';

// Form field of the admin screens: a small gold label, the control, an optional hint and an error text that is announced to assistive technology.
// The control is passed as the only child and receives the id and the accessibility attributes.
// "rule" names the input rule of the field (see utils/fieldRules): characters the rule refuses are removed while typing and the value is checked live.
export default function AdminField({ id, label, error, hint, required = false, rule, maxLength, className, children }) {
  // Text of the control, needed for the live check; selects and dates pass their own value too.
  const control = isValidElement(children) ? children : null;
  const value = control?.props.value;
  // Guard that removes refused characters while typing and explains the reason.
  const guard = useFieldGuard({ rule, maxLength, required, value });
  // Message to show: the message of the form first, then the check made after the field was left.
  const message = error || guard.liveError;
  // Ids of the hint and the error text, so the control can point to them.
  // Instruction under the field: the one given by the form first, then the one of the rule, which gives way to the message of an error.
  const helpText = hint || (message ? '' : guard.hint);
  const hintId = helpText ? `${id}-hint` : undefined;
  const errorId = message ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  // Give the control its id, its accessibility attributes and, when the field has a rule, the guarded handlers.
  const guarded = guard.resolved
    ? {
        ...guard.attributes,
        onChange: (event) => guard.handleChange(event, control.props.onChange),
        onBlur: (event) => guard.handleBlur(event, control.props.onBlur),
        onKeyDown: (event) => guard.handleKeyDown(event, control.props.onKeyDown),
      }
    : {};
  const rendered = control ? cloneElement(control, { id, 'aria-invalid': message ? true : undefined, 'aria-describedby': describedBy, ...guarded }) : children;

  // Render the label, the control, the hint, the counter and the error.
  return (
    <div className={cn('flex min-w-0 flex-col gap-1', className)}>
      <label htmlFor={id} className={cn('text-[10px] font-bold uppercase tracking-wider text-gold-dark', required && "after:ml-0.5 after:text-red-600 after:content-['*']")}>
        {label}
      </label>
      {rendered}
      {helpText && (
        <p id={hintId} className="text-[10px] text-muted">
          {helpText}
        </p>
      )}
      {guard.counter && <p className="text-right text-[10px] text-muted">{guard.counter}</p>}
      {message && (
        <p id={errorId} role="alert" className="text-[11px] font-medium text-red-600">
          {message}
        </p>
      )}
    </div>
  );
}
