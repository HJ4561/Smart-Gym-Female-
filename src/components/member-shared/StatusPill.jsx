// Import the class merging helper.
import { cn } from '../../utils/cn';

// Colour styles of every pill tone; the colours come from the project palette and the standard status colours.
const tones = {
  // Neutral pill on cream surfaces.
  neutral: 'bg-gold-soft text-charcoal',
  // Positive result such as a completed session.
  success: 'bg-emerald-50 text-emerald-700',
  // Item that needs attention soon.
  warning: 'bg-amber-50 text-amber-800',
  // Urgent item.
  danger: 'bg-red-50 text-red-700',
  // Quiet grey pill for inactive or empty states.
  muted: 'bg-charcoal/10 text-charcoal/70',
  // Dark pill used for membership badges.
  dark: 'bg-charcoal text-gold',
};

// Small rounded label used for statuses, categories and badges.
export default function StatusPill({ tone = 'neutral', icon: Icon, className, children }) {
  // Render the pill with the colours of the chosen tone.
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-px text-[9.5px] font-bold uppercase tracking-wide', tones[tone], className)}>
      {Icon && <Icon aria-hidden="true" className="size-3" />}
      {children}
    </span>
  );
}
