// Import the class merging helper.
import { cn } from '../../utils/cn';

// Pill tabs that switch between the views of one admin page; each tab controls the panel with the id "<id>-panel".
export default function AdminTabs({ tabs, active, onChange, label }) {
  // Render the tab list.
  return (
    <div role="tablist" aria-label={label} className="scrollbar-none flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-white p-1 shadow-card">
      {tabs.map(({ id, label: tabLabel, icon: Icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          id={`${id}-tab`}
          aria-selected={active === id}
          aria-controls={`${id}-panel`}
          onClick={() => onChange(id)}
          className={cn(
            'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wide transition-colors',
            active === id ? 'bg-gold text-charcoal' : 'text-muted hover:bg-alabaster hover:text-charcoal',
          )}
        >
          {Icon && <Icon aria-hidden="true" className="size-4" />}
          {tabLabel}
        </button>
      ))}
    </div>
  );
}
