// Import the class merging helper.
import { cn } from '../../utils/cn';

// Selectable pill used for category, day and time filters.
export default function FilterChip({ active, onClick, children, className }) {
  // Render a toggle button whose pressed state is exposed to assistive technology.
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors',
        active ? 'bg-gold text-charcoal' : 'bg-gold-soft text-charcoal/80 hover:bg-gold/60',
        className,
      )}
    >
      {children}
    </button>
  );
}
