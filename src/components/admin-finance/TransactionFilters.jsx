// Import React helpers.
import { useId, useState } from 'react';
// Import shared pieces.
import AdminSearchField from '../admin-shared/AdminSearchField';
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
// Import texts and helpers.
import { adminFinanceText } from '../../data/admin/finance';
import { cn } from '../../utils/cn';

// Options of the type filter: every type that the backend knows, preceded by "all types" (the empty value sends no filter).
const typeOptions = [{ value: '', label: adminFinanceText.table.allTypesLabel }, ...Object.entries(adminFinanceText.table.typeLabels).map(([value, label]) => ({ value, label }))];

// Filter area of the ledger: the search, the type, the status and the two dates.
// On phones only the search and a "Filters" button are shown and the button opens the other controls; from tablets upward everything is visible.
// "ledger" is the result of useFinanceTransactions.
export default function TransactionFilters({ ledger }) {
  // Read the texts and the icon of the filters.
  const { search, typeControl, filters: text } = adminFinanceText.table;
  const { toggleIcon: ToggleIcon } = text;
  // Whether the controls are open on phones, and the id that links the button to them.
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const { filters, setFilter } = ledger;
  // Number of filters that are set, and whether anything at all is set.
  const activeCount = Object.values(filters).filter(Boolean).length;
  const dirty = activeCount > 0 || ledger.query !== '';

  // Render the search row and the controls.
  return (
    <div className="flex flex-col gap-2 print:hidden">
      <div className="flex items-center gap-2">
        <AdminSearchField value={ledger.query} onChange={ledger.setQuery} placeholder={search.placeholder} label={search.label} className="min-w-0 flex-1 sm:max-w-sm" />
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((current) => !current)}
          className={cn(
            'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-gold/40 bg-white px-3 text-xs font-bold shadow-card transition-colors hover:border-gold hover:bg-gold-soft/60 focus-visible:outline-2 focus-visible:outline-gold sm:hidden',
            (open || activeCount > 0) && 'border-gold bg-gold-soft/40',
          )}
        >
          <ToggleIcon aria-hidden="true" className="size-4 text-gold-dark" />
          {text.toggleLabel}
          {activeCount > 0 && <span className="grid size-4 place-items-center rounded-full bg-gold text-[10px] font-extrabold text-charcoal">{activeCount}</span>}
        </button>
      </div>
      <div id={panelId} role="group" aria-label={text.groupLabel} className={cn('grid-cols-2 items-end gap-2 sm:grid-cols-4 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]', open ? 'grid' : 'hidden sm:grid')}>
        <AdminField id="finance-filter-type" label={typeControl.name}>
          <select aria-label={typeControl.label} value={filters.type} onChange={(event) => setFilter('type', event.target.value)} className={adminControlClass}>
            {typeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="finance-filter-status" label={text.statusLabel}>
          <select value={filters.status} onChange={(event) => setFilter('status', event.target.value)} className={adminControlClass}>
            {text.statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="finance-filter-from" label={text.fromLabel}>
          <input type="date" value={filters.from} max={filters.to || undefined} onChange={(event) => setFilter('from', event.target.value)} className={adminControlClass} />
        </AdminField>
        <AdminField id="finance-filter-to" label={text.toLabel}>
          <input type="date" value={filters.to} min={filters.from || undefined} onChange={(event) => setFilter('to', event.target.value)} className={adminControlClass} />
        </AdminField>
        {dirty && (
          <button type="button" onClick={ledger.reset} className="col-span-2 h-8 justify-self-start rounded-full px-2 text-[11px] font-bold text-gold-deep underline-offset-2 hover:underline sm:col-span-4 lg:col-span-1">
            {text.resetLabel}
          </button>
        )}
      </div>
    </div>
  );
}
