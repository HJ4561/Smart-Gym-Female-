// Import shared pieces.
import { adminControlClass } from '../admin-shared/AdminField';
// Import texts and helpers.
import { adminApprovalsText } from '../../data/admin/approvals';
import { cn } from '../../utils/cn';

// Comparison table of one request: every field with its live value and its proposed value.
// Fields the request changes have a tinted row, and the fields the administrator may edit show an input in the proposed column.
// "edits" holds the typed values by field and "onEdit(field, value)" stores a typed value.
export default function ApprovalChangeTable({ rows, edits, errors, disabled, onEdit }) {
  // Read the texts of the table.
  const { table, noRows } = adminApprovalsText.drawer;

  // An empty request has nothing to compare.
  if (rows.length === 0) return <p className="rounded-xl bg-alabaster/60 p-3 text-center text-[11px] text-muted">{noRows}</p>;

  // Render the heading row for wide screens and one row per field.
  return (
    <div role="table" aria-label={table.label} className="overflow-hidden rounded-xl border border-charcoal/10 text-[11px]">
      <div role="row" className="hidden bg-alabaster/70 px-3 py-2 text-[10px] font-extrabold uppercase tracking-wider text-gold-dark sm:grid sm:grid-cols-[9rem_minmax(0,1fr)_minmax(0,1fr)] sm:gap-3">
        <span role="columnheader">{table.field}</span>
        <span role="columnheader">{table.live}</span>
        <span role="columnheader">{table.proposed}</span>
      </div>
      {rows.map((row) => (
        <div key={row.field} role="row" className={cn('grid gap-1 border-t border-charcoal/10 px-3 py-2 first:border-t-0 sm:grid-cols-[9rem_minmax(0,1fr)_minmax(0,1fr)] sm:items-start sm:gap-3', row.changed && 'bg-gold-soft/40')}>
          <span role="rowheader" className="font-bold">
            {row.label}
          </span>
          <span role="cell" className="min-w-0 break-words">
            <span className="mr-1 text-[9px] font-bold uppercase tracking-wider text-muted sm:hidden">{table.live}:</span>
            {row.live}
          </span>
          <span role="cell" className="min-w-0 break-words">
            <span className="mr-1 text-[9px] font-bold uppercase tracking-wider text-muted sm:hidden">{table.proposed}:</span>
            {row.editable ? (
              <>
                <input
                  type={row.numeric ? 'number' : 'text'}
                  inputMode={row.numeric ? 'decimal' : undefined}
                  aria-label={table.editLabel(row.label)}
                  aria-invalid={errors[row.field] ? true : undefined}
                  value={edits[row.field] ?? row.input}
                  disabled={disabled}
                  onChange={(event) => onEdit(row.field, event.target.value)}
                  className={cn(adminControlClass, 'mt-0.5')}
                />
                {errors[row.field] && (
                  <span role="alert" className="mt-0.5 block text-[11px] font-medium text-red-600">
                    {errors[row.field]}
                  </span>
                )}
              </>
            ) : (
              row.proposed
            )}
          </span>
        </div>
      ))}
    </div>
  );
}
