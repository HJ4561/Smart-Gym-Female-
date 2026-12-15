// Import shared pieces.
import PillSelect from '../admin-shared/PillSelect';
// Import texts and helpers.
import { adminSiteContentText } from '../../data/admin/siteContent';
import { cn } from '../../utils/cn';

// Groups of the website: a filterable list on large screens and a dropdown on small ones.
export default function GroupList({ content }) {
  // Read the texts and the icon of the list.
  const { title, filterPlaceholder, filterLabel, filterIcon: FilterIcon, selectLabel, editedSuffix, empty } = adminSiteContentText.groups;
  // Options of the dropdown with the number of entries of every group.
  const options = content.groups.map((group) => ({ value: group.id, label: `${group.label} (${content.groupCounts[group.id].total})` }));

  // Render the dropdown for small screens and the list for large ones.
  return (
    <aside className="flex min-w-0 flex-col gap-2 print:hidden">
      <div className="lg:hidden">
        <PillSelect value={content.groupId} onChange={content.openGroup} options={options} label={selectLabel} className="w-full" />
      </div>
      <div className="hidden flex-col gap-2 lg:flex">
        <div className="flex items-center justify-between gap-2 px-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
            {title} ({content.groups.length})
          </p>
        </div>
        <label className="relative block">
          <FilterIcon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input type="text" maxLength={100} value={content.groupQuery} onChange={(event) => content.setGroupQuery(event.target.value)} placeholder={filterPlaceholder} aria-label={filterLabel} className="h-9 w-full rounded-full bg-white pl-9 pr-3 text-xs shadow-card placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-gold/40" />
        </label>
        <ul className="flex flex-col gap-1">
          {content.visibleGroups.map((group) => {
            const counts = content.groupCounts[group.id];
            const active = group.id === content.groupId && !content.allPages;
            return (
              <li key={group.id}>
                <button type="button" aria-pressed={active} onClick={() => content.openGroup(group.id)} className={cn('flex w-full items-center justify-between gap-2 rounded-full px-3 py-2 text-left text-xs font-semibold transition-colors', active ? 'bg-gold text-charcoal' : 'bg-white shadow-card hover:bg-gold-soft')}>
                  <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <span className="truncate">{group.label}</span>
                    {counts.edited > 0 && (
                      <span className="rounded-full bg-gold-soft px-1.5 py-px text-[8px] font-bold uppercase tracking-wide text-gold-deep">
                        {counts.edited} {editedSuffix}
                      </span>
                    )}
                  </span>
                  <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold', active ? 'bg-charcoal text-gold' : 'bg-alabaster text-muted')}>{counts.total}</span>
                </button>
              </li>
            );
          })}
          {content.visibleGroups.length === 0 && <li className="rounded-xl bg-white p-3 text-center text-[11px] text-muted shadow-card">{empty}</li>}
        </ul>
      </div>
    </aside>
  );
}
