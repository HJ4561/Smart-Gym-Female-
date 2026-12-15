// Import the class merging helper and the counting value.
import { cn } from '../../utils/cn';
import AnimatedValue from '../ui/AnimatedValue';

// Compact statistic card: an icon badge on the left, then a small label, the value with its unit and a caption badge.
// The card measures its own width, so very narrow cards stack the icon above the text instead of cutting or hiding any text.
export default function StatCard({ label, icon: Icon, prefix, value, unit, caption, footer, tinted = false, danger = false, className }) {
  // Text colour of the prefix and the unit follows the tone of the card.
  const quietText = danger ? 'text-red-700' : 'text-muted';

  // Render the card; tinted cards use the soft gold surface and danger cards use a soft red surface.
  return (
    <article
      className={cn(
        '@container min-h-[4.75rem] min-w-0 rounded-xl border-l-[3px] p-2.5 shadow-card transition-shadow duration-200 hover:shadow-card-hover',
        danger ? 'border-red-400 bg-red-50' : tinted ? 'border-gold bg-gold-soft/50' : 'border-gold/60 bg-white',
        className,
      )}
    >
      <div className="flex h-full flex-col gap-1.5 @[9rem]:flex-row @[9rem]:items-center @[9rem]:gap-2.5">
        {/* Icon badge. */}
        {Icon && (
          <span aria-hidden="true" className={cn('grid size-8 shrink-0 place-items-center rounded-lg text-base @[9rem]:size-9 @[9rem]:text-lg', danger ? 'bg-red-100 text-red-700' : 'bg-cream text-gold-dark')}>
            <Icon />
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {/* Label. */}
          <p className="text-[9px] font-bold uppercase leading-tight tracking-wider text-muted">{label}</p>
          {/* Value with its prefix and unit; the parts wrap onto a second line when the card is narrow. */}
          <p className="flex flex-wrap items-baseline gap-x-1">
            {prefix && <span className={cn('text-[10px] font-semibold', quietText)}>{prefix}</span>}
            <AnimatedValue value={value} className="text-base font-extrabold leading-tight @[9rem]:text-lg" />
            {unit && <span className={cn('text-[10px] font-semibold', quietText)}>{unit}</span>}
          </p>
          {/* Caption badge below the value. */}
          {caption && <div className={cn('w-fit max-w-full rounded-md px-1.5 py-0.5 text-[9px] leading-tight', danger ? 'bg-red-100/70 text-red-700' : 'bg-black/[0.04] text-muted')}>{caption}</div>}
          {/* Optional footer line, such as a progress bar or a small count. */}
          {footer && <div className="flex items-center justify-between gap-2 text-[9px] leading-tight text-muted">{footer}</div>}
        </div>
      </div>
    </article>
  );
}
