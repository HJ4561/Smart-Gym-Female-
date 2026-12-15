// Import shared pieces.
import HighlightedText from '../ui/HighlightedText';
// Import the class merging helper.
import { cn } from '../../utils/cn';

// Title of a dashboard section: small uppercase eyebrow with an optional icon, a headline with a gold phrase and a slot on the right.
export default function MemberSectionTitle({ eyebrow, eyebrowIcon: EyebrowIcon, title, highlight, subtitle, id, className, children }) {
  // Render the text on the left and the optional extra content on the right.
  return (
    <div className={cn('flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow && (
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gold-dark">
            {EyebrowIcon && <EyebrowIcon aria-hidden="true" className="size-3.5" />}
            {eyebrow}
          </p>
        )}
        <h2 id={id} className="text-lg font-extrabold leading-tight tracking-tight sm:text-xl">
          <HighlightedText text={title} highlight={highlight} />
        </h2>
        {subtitle && <p className="mt-0.5 text-[11px] text-muted sm:text-xs">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
