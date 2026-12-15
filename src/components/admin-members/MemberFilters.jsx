// Import shared pieces.
import FilterToolbar from '../ui/FilterToolbar';
import BulkActionsMenu from './BulkActionsMenu';
// Import texts and helpers.
import { adminMembersText } from '../../data/admin/members';
import { chipOptions } from '../../utils/filterOptions';

// Search, the status filter with the numbers of the statistics and the menu for bulk actions.
// Without a bulk handler (the read-only front desk) the menu is not drawn.
export default function MemberFilters({ status, onStatusChange, counts, query, onQueryChange, selectedCount, busy, onBulkAction }) {
  // Read the texts of the toolbar.
  const { filters, filterName, search } = adminMembersText;

  // Render the toolbar; the bulk menu sits on the right.
  return (
    <FilterToolbar
      search={{ value: query, onChange: onQueryChange, placeholder: search.placeholder, label: search.label }}
      filters={[{ id: 'status', label: filterName, value: status, onChange: onStatusChange, options: chipOptions(filters, counts ?? undefined) }]}
      actions={onBulkAction ? <BulkActionsMenu selectedCount={selectedCount} busy={busy} onAction={onBulkAction} /> : undefined}
    />
  );
}
