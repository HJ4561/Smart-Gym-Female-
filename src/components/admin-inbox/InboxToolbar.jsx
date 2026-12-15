// Import shared pieces.
import FilterToolbar from '../ui/FilterToolbar';
import DateRangeFilter from './DateRangeFilter';
// Import texts and helpers.
import { adminInboxText } from '../../data/admin/inbox';
import { cn } from '../../utils/cn';

// Tabs with their counts from the backend, the search, the sort order and the topic and date filters.
export default function InboxToolbar({ inbox }) {
  // Read the texts and options of the toolbar.
  const { tabs, tabsLabel, search, sort, topic } = adminInboxText;
  // The first option of the topic filter shows every topic and sends no filter.
  const topicOptions = [{ value: '', label: topic.all }, ...inbox.topicOptions];

  // Render the tabs on the left and the search and sort on the right.
  return (
    <FilterToolbar
      leading={
        <div role="tablist" aria-label={tabsLabel} className="scrollbar-none -mx-4 flex gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          {tabs.map((tab) => {
            const active = tab.id === inbox.tabId;
            return (
              <button key={tab.id} type="button" role="tab" aria-selected={active} onClick={() => inbox.changeTab(tab.id)} className={cn('flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-wide transition-colors', active ? 'bg-gold text-charcoal' : 'bg-alabaster text-muted hover:text-charcoal')}>
                {tab.label}
                <span className={cn('rounded-full px-1.5 py-px text-[10px]', active ? 'bg-charcoal text-gold' : 'bg-white')}>{inbox.counts[tab.id]}</span>
              </button>
            );
          })}
        </div>
      }
      search={{ value: inbox.query, onChange: inbox.setQuery, placeholder: search.placeholder, label: search.label }}
      filters={[
        { id: 'sort', label: sort.name, value: inbox.sort, onChange: inbox.setSort, options: sort.options },
        { id: 'topic', label: topic.name, value: inbox.topic, onChange: inbox.setTopic, options: topicOptions },
      ]}
      panelExtra={<DateRangeFilter inbox={inbox} />}
      extraActiveCount={inbox.dateFilterCount}
      onResetExtra={inbox.clearDates}
    />
  );
}
