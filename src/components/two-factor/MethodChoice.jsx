// Import the class merging helper.
import { cn } from '../../utils/cn';
// Import texts.
import { twoFactorText } from '../../data/member/twoFactor';

// Group of selectable cards that lets the person choose how codes are received; a method that cannot be used is disabled and explains why.
// "options" lists the method names, "canUse" tells whether a method is available and "onChange" receives the chosen method.
export default function MethodChoice({ value, onChange, options, canUse, disabled = false }) {
  // Read the texts of the methods.
  const { methods, methodGroupLabel, emailUnavailableHint } = twoFactorText;

  // Render one radio-style card per method.
  return (
    <div role="radiogroup" aria-label={methodGroupLabel} className="grid gap-2 sm:grid-cols-2">
      {options.map((method) => {
        const { label, hint, icon: Icon } = methods[method];
        const usable = canUse(method);
        const selected = value === method;
        return (
          <button
            key={method}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled || !usable}
            onClick={() => onChange(method)}
            className={cn(
              'flex items-start gap-2 rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:cursor-not-allowed disabled:opacity-60',
              selected ? 'border-gold bg-gold-soft' : 'border-charcoal/15 bg-white hover:border-gold/60',
            )}
          >
            <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold-dark" />
            <span className="min-w-0">
              <span className="block text-xs font-bold">{label}</span>
              <span className="block text-[10px] text-muted">{usable ? hint : emailUnavailableHint}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
