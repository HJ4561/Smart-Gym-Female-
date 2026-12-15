// Import the class merging helper.
import { cn } from '../../utils/cn';

// Small translucent badge with an icon, used for trust highlights on dark hero panels.
export default function InfoPill({ icon: Icon, children, className }) {
  // Render the compact pill with an optional leading icon.
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white',
        className,
      )}
    >
      {Icon && <Icon aria-hidden="true" className="size-3.5 text-gold" />}
      {children}
    </span>
  );
}
