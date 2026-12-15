// Import shared pieces.
import Button from '../ui/Button';
import ConfirmDialog from '../shared/ConfirmDialog';
import FilterToolbar from '../ui/FilterToolbar';
// Import texts and helpers.
import { adminRegistrationsText } from '../../data/admin/registrations';
import { chipOptions } from '../../utils/filterOptions';

// Search, the status filter with its numbers and the two buttons that approve paid signups in one step; each button asks for a confirmation first.
export default function RegistrationFilters({ queue }) {
  // Read the texts and icons of the toolbar.
  const { filters, filterName, search, batch } = adminRegistrationsText;
  const { todayIcon: TodayIcon, allIcon: AllIcon, dialog } = batch;

  // Render the toolbar; the two bulk buttons sit on the right.
  return (
    <FilterToolbar
      search={{ value: queue.query, onChange: queue.setQuery, placeholder: search.placeholder, label: search.label }}
      filters={[{ id: 'status', label: filterName, value: queue.filter, onChange: queue.setFilter, options: chipOptions(filters, queue.counts ?? undefined) }]}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" disabled={queue.busy} onClick={() => queue.pressBulk('today')} icon={<TodayIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
            {batch.todayLabel}
          </Button>
          <Button type="button" size="sm" disabled={queue.busy} onClick={() => queue.pressBulk('all')} icon={<AllIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
            {batch.allLabel}
          </Button>
          {/* Confirmation of the bulk approval; it lives in a portal, so the toolbar layout is not affected. */}
          <ConfirmDialog
            open={queue.pendingBulk !== ''}
            title={dialog.title}
            question={queue.pendingBulk === 'today' ? dialog.todayQuestion : dialog.allQuestion}
            note={dialog.note}
            confirmLabel={dialog.confirmLabel}
            cancelLabel={dialog.cancelLabel}
            busy={queue.busy}
            onConfirm={queue.confirmBulk}
            onCancel={queue.cancelBulk}
          />
        </div>
      }
    />
  );
}
