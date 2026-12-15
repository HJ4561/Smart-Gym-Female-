// Import shared pieces.
import AdminTabs from '../admin-shared/AdminTabs';
import FilterToolbar from '../ui/FilterToolbar';
// Import texts.
import { adminTrainerHoursText } from '../../data/admin/trainerHours';

// Row with the two tabs and, on the hours tab, the search and the filter of trainers who take clients.
export default function HoursToolbar({ tab, onTabChange, query, onQueryChange, accepting, onAcceptingChange }) {
  // Read the texts of the toolbar.
  const { tabs, search, acceptingFilter } = adminTrainerHoursText;

  // Render the tabs on the left and the search on the right.
  return (
    <FilterToolbar
      leading={<AdminTabs tabs={tabs.items} active={tab} onChange={onTabChange} label={tabs.label} />}
      search={tab === 'hours' ? { value: query, onChange: onQueryChange, placeholder: search.placeholder, label: search.label } : undefined}
      filters={tab === 'hours' ? [{ id: 'accepting', label: acceptingFilter.name, value: accepting, onChange: onAcceptingChange, options: acceptingFilter.options }] : []}
    />
  );
}
