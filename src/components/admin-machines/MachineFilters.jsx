// Import shared pieces.
import FilterToolbar from '../ui/FilterToolbar';
// Import texts and helpers.
import { adminMachinesText } from '../../data/admin/machines';
import { chipOptions } from '../../utils/filterOptions';

// Search with the status and category filters.
export default function MachineFilters({ inventory }) {
  // Read the texts of the toolbar.
  const { filters, filterName, categoryControl, search } = adminMachinesText;
  // Options of the category filter: all categories first, then the categories of the backend.
  const categoryOptions = [{ value: '', label: categoryControl.allLabel }, ...inventory.categories];

  // Render the toolbar.
  return (
    <FilterToolbar
      search={{ value: inventory.query, onChange: inventory.setQuery, placeholder: search.placeholder, label: search.label }}
      filters={[
        { id: 'status', label: filterName, value: inventory.chip, onChange: inventory.setChip, options: chipOptions(filters) },
        { id: 'category', label: categoryControl.name, value: inventory.category, onChange: inventory.setCategory, options: categoryOptions },
      ]}
    />
  );
}
