// Import shared pieces.
import FilterToolbar from '../ui/FilterToolbar';
// Import texts and helpers.
import { adminStaffText } from '../../data/admin/staff';
import { chipOptions } from '../../utils/filterOptions';

// Search with the role filter (with the numbers of the statistics) and the status filter of the roster.
export default function StaffFilters({ roster }) {
  // Read the texts of the toolbar.
  const { roles, roleFilterName, statusFilter, search } = adminStaffText;

  // Render the toolbar.
  return (
    <FilterToolbar
      search={{ value: roster.query, onChange: roster.setQuery, placeholder: search.placeholder, label: search.label }}
      filters={[
        { id: 'role', label: roleFilterName, value: roster.role, onChange: roster.setRole, options: chipOptions(roles, roster.counts) },
        { id: 'status', label: statusFilter.name, value: roster.statusFilter, onChange: roster.setStatusFilter, options: statusFilter.options },
      ]}
    />
  );
}
