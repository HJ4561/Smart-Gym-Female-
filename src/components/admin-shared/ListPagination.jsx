// Import icons.
import { MdChevronLeft, MdChevronRight } from 'react-icons/md';
// Import the class merging helper.
import { cn } from '../../utils/cn';
import { t as tr } from '../../i18n/translate';

// Shared look of the previous and next buttons.
const stepClass = 'inline-flex items-center gap-0.5 rounded-full bg-alabaster px-3 py-1.5 text-[11px] font-semibold transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50';

// Page numbers to show: the first, the last and the neighbours of the current page, with a gap marker ("gap") between distant numbers.
function buildPageItems(page, pageCount) {
  const wanted = new Set([1, pageCount, page - 1, page, page + 1].filter((number) => number >= 1 && number <= pageCount));
  const sorted = [...wanted].sort((a, b) => a - b);
  // Insert a gap marker wherever two shown numbers are not neighbours.
  return sorted.flatMap((number, index) => (index > 0 && number - sorted[index - 1] > 1 ? [`gap-${number}`, number] : [number]));
}

// Pagination row: a summary on the left and the page controls on the right.
// "variant" is "compact" (previous, current page, next) or "numbered" (page numbers with gaps); "iconOnlySteps" shows the previous and next buttons as arrows only.
export default function ListPagination({ summary, page, pageCount, onPageChange, label, variant = 'numbered', previousLabel = 'Previous', nextLabel = 'Next', iconOnlySteps = false }) {
  // Render the summary and the controls.
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-[10px] text-muted sm:text-[11px]">{summary}</p>
      <nav aria-label={label} className="flex items-center gap-1">
        <button type="button" disabled={page <= 1} aria-label={previousLabel} onClick={() => onPageChange(page - 1)} className={stepClass}>
          {variant === 'numbered' && <MdChevronLeft aria-hidden="true" className="size-4" />}
          {!iconOnlySteps && previousLabel}
        </button>
        {variant === 'compact' ? (
          <span aria-current="page" className="rounded-full bg-gold px-3 py-1.5 text-[11px] font-bold text-charcoal">
            Page {page}
          </span>
        ) : (
          buildPageItems(page, pageCount).map((item) =>
            typeof item === 'string' ? (
              <span key={item} aria-hidden="true" className="px-0.5 text-[11px] text-muted">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                aria-label={tr(`Page ${item}`)}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => onPageChange(item)}
                className={cn('size-7 rounded-full text-[11px] font-semibold transition-colors', item === page ? 'bg-gold text-charcoal' : 'bg-alabaster hover:bg-gold-soft')}
              >
                {item}
              </button>
            ),
          )
        )}
        <button type="button" disabled={page >= pageCount} aria-label={nextLabel} onClick={() => onPageChange(page + 1)} className={stepClass}>
          {!iconOnlySteps && nextLabel}
          {variant === 'numbered' && <MdChevronRight aria-hidden="true" className="size-4" />}
        </button>
      </nav>
    </div>
  );
}
