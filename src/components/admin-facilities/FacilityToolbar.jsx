// Import shared pieces.
import FilterToolbar from '../ui/FilterToolbar';
// Import texts.
import { adminFacilitiesText } from '../../data/admin/facilities';

// Search and filters of the facility board: the count of the shown facilities on the left, then the search and the "Filters" button.
export default function FacilityToolbar({ board }) {
  // Read the texts of the toolbar and the live status choices.
  const { toolbar, statuses } = adminFacilitiesText;
  // Options of the filters; the first option of each one stands for "all".
  const categoryOptions = [{ value: 'all', label: toolbar.category.all }, ...board.categories.map((category) => ({ value: category, label: category }))];
  const statusOptions = [{ value: 'all', label: toolbar.status.all }, ...statuses.map((status) => ({ value: status.id, label: status.label }))];

  // Render the count on the left and the controls on the right.
  return (
    <FilterToolbar
      leading={
        <p aria-live="polite" className="text-[11px] font-bold text-muted">
          {toolbar.count(board.visible.length, board.summary?.total ?? board.facilities.length)}
        </p>
      }
      search={{ value: board.query, onChange: board.setQuery, placeholder: toolbar.search.placeholder, label: toolbar.search.label }}
      filters={[
        { id: 'category', label: toolbar.category.name, value: board.category, onChange: board.setCategory, options: categoryOptions },
        { id: 'status', label: toolbar.status.name, value: board.status, onChange: board.setStatus, options: statusOptions },
        { id: 'listing', label: toolbar.listing.name, value: board.listing, onChange: board.setListing, options: toolbar.listing.options },
      ]}
    />
  );
}
