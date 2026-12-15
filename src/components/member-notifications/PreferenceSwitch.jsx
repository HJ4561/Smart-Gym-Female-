// Import the class merging helper.
import { cn } from '../../utils/cn';

// One labelled on/off switch built as an accessible button with the switch role.
export default function PreferenceSwitch({ id, label, description, checked, disabled, onToggle }) {
  // Render the text on the left and the track with its knob on the right.
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-alabaster p-2.5">
      <div className="min-w-0">
        <p id={`${id}-label`} className="text-xs font-bold">
          {label}
        </p>
        <p id={`${id}-hint`} className="text-[10px] text-muted">
          {description}
        </p>
      </div>
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-hint`}
        disabled={disabled}
        onClick={onToggle}
        className={cn(
          'relative h-5 w-9 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60',
          checked ? 'bg-gold' : 'bg-charcoal/20',
        )}
      >
        <span aria-hidden="true" className={cn('absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow-card transition-transform', checked && 'translate-x-4')} />
      </button>
    </div>
  );
}
