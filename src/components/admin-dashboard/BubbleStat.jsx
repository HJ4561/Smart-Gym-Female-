// Import the class merging helper.
import { cn } from '../../utils/cn';

// Small badge with a label and a number; the accent version uses the soft gold surface.
export default function BubbleStat({ label, value, accent = false }) {
  // Render the pill with the label before the number.
  return (
    <p className={cn('inline-flex items-center gap-1.5 rounded-full px-2 py-0.5', accent ? 'bg-gold-soft' : 'bg-alabaster')}>
      <span className="text-[8px] font-bold uppercase leading-tight tracking-wide text-muted">{label}</span>
      <span className={cn('text-xs font-extrabold leading-none', accent && 'text-gold-deep')}>{value}</span>
    </p>
  );
}
