// Import the class merging helper and the texts.
import { cn } from '../../utils/cn';
import { notificationsText } from '../../data/member/notifications';
import { t as tr } from '../../i18n/translate';

// Shared look of the previous and next buttons.
const stepClass = 'rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

// Page navigation below the feed: a summary on the left and numbered buttons on the right.
export default function NotificationPagination({ page, pageCount, pageSize, total, onPageChange }) {
  // Read the texts of the pagination.
  const { previous, next, label, summary } = notificationsText.pagination;
  // Work out which items are on the current page.
  const shown = Math.min(pageSize, Math.max(0, total - (page - 1) * pageSize));

  // Render the summary and the buttons.
  return (
    <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-[10px] text-muted sm:text-[11px]">
        {summary}: {shown} of {total}
      </p>
      <nav aria-label={label} className="flex items-center gap-1">
        <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className={cn(stepClass, 'bg-alabaster hover:bg-gold-soft')}>
          {previous}
        </button>
        {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
          <button
            key={number}
            type="button"
            aria-label={tr(`Page ${number}`)}
            aria-current={number === page ? 'page' : undefined}
            onClick={() => onPageChange(number)}
            className={cn('size-7 rounded-full text-[11px] font-semibold transition-colors', number === page ? 'bg-gold text-charcoal' : 'bg-alabaster hover:bg-gold-soft')}
          >
            {number}
          </button>
        ))}
        <button type="button" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)} className={cn(stepClass, 'bg-alabaster hover:bg-gold-soft')}>
          {next}
        </button>
      </nav>
    </div>
  );
}
