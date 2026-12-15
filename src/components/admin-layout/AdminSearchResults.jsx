// Import the texts and the class merging helper.
import { adminLayoutText } from '../../data/admin/layout';
import { cn } from '../../utils/cn';

// Result list of the global search: the groups with their rows, or one of the three message states.
export default function AdminSearchResults({ listId, status, groups, activeIndex, onChoose }) {
  // Read the texts of the list.
  const { searchResultsLabel, searching, noResults, searchError } = adminLayoutText;
  // Position of the next row in the flat list of all rows, used to match the highlighted row.
  let rowIndex = 0;

  // Render the box under the field; it holds either a message or the grouped rows.
  return (
    <div id={listId} role="listbox" aria-label={searchResultsLabel} className="absolute right-0 top-full z-30 mt-1.5 max-h-80 w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl bg-white p-1.5 shadow-card-hover">
      {/* Message while the request is on its way. */}
      {status === 'loading' && (
        <p role="status" className="px-3 py-2.5 text-[11px] text-muted">
          {searching}
        </p>
      )}
      {/* Message when the request failed. */}
      {status === 'error' && (
        <p role="status" className="px-3 py-2.5 text-[11px] text-muted">
          {searchError}
        </p>
      )}
      {/* Message when the answer holds no row at all. */}
      {status === 'ready' && groups.length === 0 && (
        <p role="status" className="px-3 py-2.5 text-[11px] text-muted">
          {noResults}
        </p>
      )}
      {/* One block per non empty group. */}
      {status === 'ready' &&
        groups.map((group) => (
          <div key={group.id} role="group" aria-labelledby={`${listId}-${group.id}`} className="py-1">
            <p id={`${listId}-${group.id}`} className="px-3 pb-1 text-[9px] font-bold uppercase tracking-wider text-gold-dark">
              {group.label}
            </p>
            {group.items.map((item) => {
              // Index of this row in the flat list.
              const index = rowIndex;
              rowIndex += 1;
              const active = index === activeIndex;
              return (
                <button key={item.id} id={`${listId}-option-${index}`} type="button" role="option" aria-selected={active} onClick={() => onChoose(item)} className={cn('flex w-full flex-col items-start rounded-xl px-3 py-1.5 text-left transition-colors hover:bg-alabaster', active && 'bg-gold-soft')}>
                  <span className="w-full truncate text-xs font-bold">{item.title}</span>
                  {item.subtitle && <span className="w-full truncate text-[10px] text-muted">{item.subtitle}</span>}
                </button>
              );
            })}
          </div>
        ))}
    </div>
  );
}
