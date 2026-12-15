// Import shared pieces and helpers.
import Input from '../ui/Input';
import { cn } from '../../utils/cn';
import { deskWalkInText } from '../../data/desk/walkIn';

// How the person paid at the desk: cash or card terminal, with the optional number of the terminal slip.
export default function WalkInPaymentFields({ payment, reference, onPaymentChange, onReferenceChange, error }) {
  // Read the texts of the section.
  const { payment: text } = deskWalkInText;

  // Render the two choices and the reference field.
  return (
    <div className="flex flex-col gap-2.5">
      <div role="radiogroup" aria-label={text.groupLabel} className="grid grid-cols-2 gap-2 sm:max-w-md">
        {text.options.map(({ value, label, icon: Icon }) => {
          const active = payment === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onPaymentChange(value)}
              className={cn('flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-bold transition-colors', active ? 'border-gold bg-gold-soft' : 'border-charcoal/10 bg-white hover:border-gold/60')}
            >
              <Icon aria-hidden="true" className="size-4 text-gold-dark" />
              {label}
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="text-[11px] font-medium text-red-600">
          {error}
        </p>
      )}
      {payment === 'card_terminal' && (
        <Input
          id="walk-in-reference"
          optional
          label={text.referenceLabel}
          hint={text.referenceHint}
          placeholder={text.referencePlaceholder}
          rule={{ kind: 'text', maxLength: 60 }}
          maxLength={60}
          value={reference}
          onChange={(event) => onReferenceChange(event.target.value)}
          className="sm:max-w-md"
        />
      )}
    </div>
  );
}
