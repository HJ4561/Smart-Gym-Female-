// Import shared pieces.
import FilterToolbar from '../ui/FilterToolbar';
// Import texts and helpers.
import { adminWebsiteListsText } from '../../data/admin/websiteLists';
import { cn } from '../../utils/cn';

// Tabs of the collections, the search, the status filter, one filter for every field with choices and the counts of published items and drafts.
export default function ListToolbar({ lists }) {
  // Read the texts of the toolbar.
  const { tabsLabel, statuses, statusControl, publishedLabel, draftsLabel, search } = adminWebsiteListsText;
  // Status options with the number of items behind each one.
  const statusOptions = statuses.map((option) => ({ ...option, label: `${option.label} (${lists.counts[option.value === 'published' ? 'published' : option.value === 'draft' ? 'draft' : 'all']})` }));
  const activeLabel = lists.tabs.find((tab) => tab.id === lists.tabId)?.label ?? '';

  // Render the tabs on the left and the controls on the right.
  return (
    <FilterToolbar
      leading={
        <div role="tablist" aria-label={tabsLabel} className="scrollbar-none flex max-w-full shrink-0 gap-1 overflow-x-auto rounded-full bg-alabaster p-1">
          {lists.tabs.map((tab) => {
            const active = tab.id === lists.tabId;
            return (
              <button key={tab.id} type="button" role="tab" aria-selected={active} onClick={() => lists.changeTab(tab.id)} className={cn('flex flex-1 shrink-0 items-center justify-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-bold uppercase tracking-wide transition-colors', active ? 'bg-gold text-charcoal' : 'text-muted hover:text-charcoal')}>
                {tab.label}
                <span className={cn('rounded-full px-1.5 py-px text-[10px]', active ? 'bg-charcoal text-gold' : 'bg-white')}>{active ? lists.counts.all : tab.count}</span>
              </button>
            );
          })}
        </div>
      }
      search={{ value: lists.query, onChange: lists.setQuery, placeholder: search.placeholder(activeLabel), label: search.label }}
      filters={[{ id: 'status', label: statusControl.name, value: lists.status, onChange: lists.setStatus, options: statusOptions }, ...lists.choiceFilters]}
      actions={
        <p className="flex shrink-0 items-center gap-1.5 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1.5 text-emerald-700">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-500" />
            {lists.counts.published} {publishedLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-alabaster px-2.5 py-1.5 text-muted">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-charcoal/30" />
            {lists.counts.draft} {draftsLabel}
          </span>
        </p>
      }
    />
  );
}
