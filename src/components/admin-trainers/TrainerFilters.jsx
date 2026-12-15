// Import shared pieces.
import Button from '../ui/Button';
import FilterToolbar from '../ui/FilterToolbar';
// Import texts and helpers.
import { adminTrainersText } from '../../data/admin/trainers';
import { chipOptions } from '../../utils/filterOptions';

// Search, the status filter and the button that adds a trainer.
export default function TrainerFilters({ directory }) {
  // Read the texts and icons of the toolbar.
  const { filters, filterName, search, add } = adminTrainersText;
  const { icon: AddIcon } = add;

  // Render the toolbar; the add button sits on the right.
  return (
    <FilterToolbar
      search={{ value: directory.query, onChange: directory.setQuery, placeholder: search.placeholder, label: search.label }}
      filters={[{ id: 'status', label: filterName, value: directory.chip, onChange: directory.setChip, options: chipOptions(filters) }]}
      actions={
        <Button type="button" size="sm" onClick={directory.openAdd} icon={<AddIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
          {add.label}
        </Button>
      }
    />
  );
}
