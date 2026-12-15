// Import the class merging helper.
import { cn } from '../../utils/cn';

// Grid of the free slots of one day; it behaves as a radio group, so exactly one slot can be chosen.
export default function SlotPicker({ slots, value, onChange, label }) {
  // Render one button per slot; the chosen slot is highlighted.
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-3 gap-1.5 min-[420px]:grid-cols-4 lg:grid-cols-3">
      {slots.map((slot) => {
        const chosen = slot.start === value;
        return (
          <button
            key={slot.start}
            type="button"
            role="radio"
            aria-checked={chosen}
            onClick={() => onChange(slot.start)}
            className={cn('h-8 rounded-full text-xs font-bold transition-colors', chosen ? 'bg-gold text-charcoal' : 'bg-gold-soft text-charcoal/80 hover:bg-gold/60')}
          >
            {slot.label}
          </button>
        );
      })}
    </div>
  );
}
