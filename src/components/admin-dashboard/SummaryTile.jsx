// Import the class merging helper and the counting value.
import { cn } from '../../utils/cn';
import AnimatedValue from '../ui/AnimatedValue';

// Compact summary tile with a gold top edge: label, value with optional prefix and suffix, free content and a caption badge.
export default function SummaryTile({ label, prefix, value, suffix, caption, className, children }) {
  // Render the tile; the caption is pushed to the bottom so tiles of one row line up.
  return (
    <article className={cn('flex min-h-[5.5rem] min-w-0 flex-col gap-1.5 rounded-xl border-t-2 border-gold bg-white p-2.5 shadow-card transition-shadow duration-200 hover:shadow-card-hover', className)}>
      <p className="text-[9px] font-bold uppercase leading-tight tracking-wider text-gold-dark">{label}</p>
      <p className="flex flex-wrap items-baseline gap-x-1">
        {prefix && <span className="text-[10px] font-semibold text-muted">{prefix}</span>}
        <AnimatedValue value={value} className="text-lg font-extrabold leading-tight" />
        {suffix && <span className="text-[10px] font-semibold text-muted">{suffix}</span>}
      </p>
      {children}
      {caption && <p className="mt-auto w-fit max-w-full rounded-md bg-black/[0.04] px-1.5 py-0.5 text-[9px] leading-tight text-muted">{caption}</p>}
    </article>
  );
}
