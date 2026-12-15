// Import shared pieces.
import AdminSearchField from '../admin-shared/AdminSearchField';
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
// Import texts and helpers.
import { adminZatcaText } from '../../data/admin/zatca';
import { cn } from '../../utils/cn';

// Filter area of the invoice log: quick status chips, then the type, the two dates and the search.
// Changing a filter goes back to page 1 in the hook. On phones the chips scroll sideways and the controls stack.
export default function ZatcaInvoiceFilters({ invoices }) {
  // Read the texts of the filters.
  const { search, statusChips, type, dates } = adminZatcaText.invoices;
  // Whether anything is filtered, so the reset button is only shown when it has work to do.
  const dirty = Boolean(invoices.query || invoices.status || invoices.type || invoices.from || invoices.to);

  // Render the chips and the controls.
  return (
    <div className="flex flex-col gap-2">
      <div role="group" aria-label={statusChips.label} className="scrollbar-none -mx-3.5 flex gap-1 overflow-x-auto px-3.5 sm:mx-0 sm:flex-wrap sm:px-0">
        {statusChips.options.map((option) => (
          <button
            key={option.value || 'all'}
            type="button"
            aria-pressed={invoices.status === option.value}
            onClick={() => invoices.setStatus(option.value)}
            className={cn('shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wide transition-colors', invoices.status === option.value ? 'bg-gold text-charcoal' : 'bg-alabaster text-muted hover:text-charcoal')}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className="grid items-end gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,10rem)_minmax(0,10rem)_minmax(0,10rem)_minmax(0,1fr)]">
        <AdminField id="zatca-filter-type" label={type.label}>
          <select value={invoices.type} onChange={(event) => invoices.setType(event.target.value)} className={adminControlClass}>
            {type.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="zatca-filter-from" label={dates.from}>
          <input type="date" value={invoices.from} max={invoices.to || undefined} onChange={(event) => invoices.setFrom(event.target.value)} className={adminControlClass} />
        </AdminField>
        <AdminField id="zatca-filter-to" label={dates.to}>
          <input type="date" value={invoices.to} min={invoices.from || undefined} onChange={(event) => invoices.setTo(event.target.value)} className={adminControlClass} />
        </AdminField>
        <AdminSearchField value={invoices.query} onChange={invoices.setQuery} placeholder={search.placeholder} label={search.label} className="sm:col-span-2 lg:col-span-1" />
      </div>
      {dirty && (
        <button type="button" onClick={invoices.reset} className="self-start rounded-full px-2 py-1 text-[11px] font-bold text-gold-deep underline-offset-2 hover:underline">
          {dates.resetLabel}
        </button>
      )}
    </div>
  );
}
