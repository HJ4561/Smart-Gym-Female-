// Import shared pieces.
import Textarea from '../ui/Textarea';
// Import the texts and the class merging helper.
import { shopText } from '../../data/member/shop';
import { cn } from '../../utils/cn';

// The two pickup choices, in the order they are shown.
const { groupLabel, locker, counter, notesLabel, notesPlaceholder, notesLimit } = shopText.pickup;
const CHOICES = [locker, counter];

// Pickup choice of an order and its optional note.
export default function CheckoutOptions({ delivery, onDeliveryChange, notes, onNotesChange, disabled }) {
  // Render the radio options and the note field.
  return (
    <div className="flex flex-col gap-2.5">
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted">{groupLabel}</legend>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {CHOICES.map((choice) => (
            <label
              key={choice.id}
              className={cn('flex cursor-pointer items-start gap-2 rounded-xl border p-2.5 text-[11px] transition-colors', delivery === choice.id ? 'border-gold bg-gold-soft/60' : 'border-charcoal/10 bg-white hover:border-gold/60')}
            >
              <input type="radio" name="shop-pickup" value={choice.id} checked={delivery === choice.id} onChange={() => onDeliveryChange(choice.id)} disabled={disabled} className="mt-0.5 accent-gold-dark" />
              <span>
                <span className="block text-xs font-bold">{choice.label}</span>
                <span className="text-muted">{choice.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <Textarea id="shop-order-notes" label={notesLabel} rows={2} maxLength={notesLimit} value={notes} onChange={(event) => onNotesChange(event.target.value)} placeholder={notesPlaceholder} disabled={disabled} />
    </div>
  );
}
