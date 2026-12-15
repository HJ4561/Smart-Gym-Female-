// Import shared pieces.
import Button from '../ui/Button';
import StatusPill from '../member-shared/StatusPill';
// Import texts and helpers.
import { adminInsightsText } from '../../data/admin/insights';
import { cn } from '../../utils/cn';

// Left edge colour and pill tone of every priority.
const priorityStyle = {
  high: { edge: 'border-gold', tone: 'warning' },
  medium: { edge: 'border-gold/60', tone: 'neutral' },
  low: { edge: 'border-gold-soft', tone: 'muted' },
};

// One item that needs an administrator: icon, title with a priority pill and a count, explanation and a button to the page that solves it.
export default function AttentionItem({ item }) {
  // Read the texts, the icon lookup and the priority labels.
  const { priorityLabels, arrowIcon: ArrowIcon, openLabel, icons, fallbackIcon } = adminInsightsText.attention;
  // The backend names a Material icon; names that are not known use the neutral icon.
  const Icon = icons[item.iconName] ?? fallbackIcon;
  const style = priorityStyle[item.priority] ?? priorityStyle.low;

  // Render the row: text on the left, action on the right on wide screens.
  return (
    <li className={cn('flex flex-col gap-2.5 rounded-2xl border-l-4 bg-white p-3.5 shadow-card sm:flex-row sm:items-center sm:justify-between', style.edge)}>
      <div className="flex min-w-0 items-start gap-3">
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-alabaster text-base text-gold-dark">
          <Icon />
        </span>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-extrabold leading-tight">{item.title}</span>
            <StatusPill tone={style.tone}>{priorityLabels[item.priority] ?? priorityLabels.low}</StatusPill>
            {item.count > 0 && <StatusPill tone="neutral">{item.count}</StatusPill>}
          </p>
          {item.description && <p className="mt-0.5 text-[11px] leading-relaxed text-muted sm:text-xs">{item.description}</p>}
        </div>
      </div>
      {/* The button only exists when the backend path opens a page of this portal. */}
      {item.path && (
        <Button to={item.path} variant="soft" size="xs" icon={<ArrowIcon aria-hidden="true" className="size-3.5" />} className="self-start uppercase tracking-wider sm:self-center">
          {item.actionLabel || openLabel}
        </Button>
      )}
    </li>
  );
}
