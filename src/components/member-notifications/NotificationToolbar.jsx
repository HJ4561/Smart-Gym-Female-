// Import shared pieces.
import Reveal from '../ui/Reveal';
import FilterToolbar from '../ui/FilterToolbar';
import NotificationDateRange from './NotificationDateRange';
// Import texts.
import { notificationsText } from '../../data/member/notifications';

// Toolbar above the feed: a search and one filter, and a day range when "range" is given; the options come from the loaded notifications.
// "range" is { from, to, invalid, count, onFromChange, onToChange, onClear }.
export default function NotificationToolbar({ filters, filter, onFilterChange, query, onQueryChange, counts, range }) {
  // Read the texts of the toolbar.
  const { filterName, searchPlaceholder, searchLabel } = notificationsText;

  // Show a counter next to the options that have a total.
  const optionLabel = ({ id, label }) => (id === 'all' ? `${label} (${counts.all})` : id === 'unread' ? `${label} (${counts.unread})` : label);

  // Render the toolbar.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <FilterToolbar
        look="member"
        search={{ value: query, onChange: onQueryChange, placeholder: searchPlaceholder, label: searchLabel }}
        filters={[{ id: 'show', label: filterName, value: filter, onChange: onFilterChange, options: filters.map((item) => ({ value: item.id, label: optionLabel(item) })) }]}
        panelExtra={range && <NotificationDateRange from={range.from} to={range.to} rangeInvalid={range.invalid} onFromChange={range.onFromChange} onToChange={range.onToChange} />}
        extraActiveCount={range?.count ?? 0}
        onResetExtra={range?.onClear}
      />
    </Reveal>
  );
}
