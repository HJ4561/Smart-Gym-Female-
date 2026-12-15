// Import the class merging helper.
import { cn } from '../../utils/cn';

// Small uppercase pill that introduces a section headline.
export default function SectionTag({ icon: Icon, children, className }) {
  // Render the compact pill with an optional leading icon.
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-charcoal',
        className,
      )}
    >
      {/* Show the icon only when one is supplied. */}
      {Icon && <Icon aria-hidden="true" className="size-3 text-gold-dark" />}
      {children}
    </span>
  );
}
