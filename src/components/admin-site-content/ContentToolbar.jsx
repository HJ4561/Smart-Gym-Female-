// Import shared pieces.
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
import FilterToolbar from '../ui/FilterToolbar';
// Import texts and helpers.
import { adminSiteContentText } from '../../data/admin/siteContent';
import { cn } from '../../utils/cn';

// Switch between texts and images, the search, the two checkboxes and the save-all button.
export default function ContentToolbar({ content }) {
  // Read the texts and icons of the toolbar.
  const { tabs, tabsLabel, toolbar } = adminSiteContentText;
  const { saveAllIcon: SaveIcon } = toolbar;
  const scopeNoun = tabs.find((tab) => tab.id === content.kind).scopeNoun;

  // Render the tabs, then the filters.
  return (
    <div className="flex flex-col gap-2.5 print:hidden">
      <div role="tablist" aria-label={tabsLabel} className="flex w-fit gap-1 rounded-full bg-alabaster p-1">
        {tabs.map((tab) => {
          const { icon: TabIcon } = tab;
          const active = tab.id === content.kind;
          return (
            <button key={tab.id} type="button" role="tab" aria-selected={active} onClick={() => content.setKind(tab.id)} className={cn('inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-wide transition-colors', active ? 'bg-gold text-charcoal' : 'text-muted hover:text-charcoal')}>
              <TabIcon aria-hidden="true" className="size-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <PanelCard>
        <FilterToolbar
          search={{ value: content.query, onChange: content.setQuery, placeholder: toolbar.searchPlaceholder[content.kind], label: toolbar.searchLabel }}
          actions={
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold">
                <input type="checkbox" checked={content.allPages} onChange={(event) => content.setAllPages(event.target.checked)} className="size-3.5 accent-gold" />
                {toolbar.allPagesLabel}
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold">
                <input type="checkbox" checked={content.editedOnly} onChange={(event) => content.setEditedOnly(event.target.checked)} className="size-3.5 accent-gold" />
                {toolbar.editedOnlyLabel}
              </label>
              <p className="border-l border-gold-soft pl-3 leading-tight">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-gold-dark">{toolbar.scopeLabel}</span>
                <span className="text-xs font-extrabold">
                  {content.scopeCount.toLocaleString('en-US')} {scopeNoun}
                </span>
              </p>
              {content.kind === 'text' && (
                <Button type="button" size="sm" disabled={content.busy || content.unsavedCount === 0} onClick={content.saveAll} icon={<SaveIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
                  {toolbar.saveAllLabel}
                  {content.unsavedCount > 0 && ` (${content.unsavedCount})`}
                </Button>
              )}
            </div>
          }
        />
      </PanelCard>
    </div>
  );
}
