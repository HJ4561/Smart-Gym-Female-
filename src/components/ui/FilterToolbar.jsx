// Import React helpers.
import { useId, useState } from "react";
// Import shared pieces.
import ExpandingSearch from "./ExpandingSearch";
import FilterDropdown from "./FilterDropdown";
// Import the shared texts and the class merging helper.
import { filterToolbarText } from "../../data/filterToolbar";
import { cn } from "../../utils/cn";

// Classes of the two looks of the "Filters" button: a squared button with softly rounded corners and a light gold border.
const looks = {
  admin: "h-9 border border-gold/40 bg-white shadow-card",
  member: "h-8 border border-gold/40 bg-white",
};

// Toolbar of a list: a search that starts as an icon, one "Filters" button that shows the filter dropdowns, and room for extra buttons.
// "search" is { value, onChange, placeholder, label, shortcut? }; "filters" is a list of { id, label, value, onChange, options, defaultValue? };
// "leading" holds content on the left, such as tabs, and "actions" holds buttons on the right.
// "panelExtra" holds extra controls, such as date fields, inside the row of filters; "extraActiveCount" is how many of them are set and "onResetExtra" clears them.
export default function FilterToolbar({
  search,
  filters = [],
  panelExtra,
  extraActiveCount = 0,
  onResetExtra,
  leading,
  actions,
  look = "admin",
  className,
}) {
  // Read the icon and the texts.
  const {
    filtersIcon: FiltersIcon,
    filtersLabel,
    resetLabel,
  } = filterToolbarText;
  // Whether the row of filters is shown, and the id that links the button to that row.
  const [open, setOpen] = useState(false);
  const panelId = useId();
  // A filter counts as active when it differs from its first option, which stands for "all".
  const isActive = (filter) =>
    filter.value !== (filter.defaultValue ?? filter.options[0]?.value);
  const activeCount = filters.filter(isActive).length + extraActiveCount;
  // The button and the row exist when there is any filter control to show.
  const hasPanel = filters.length > 0 || Boolean(panelExtra);

  // Put every active filter back to its first option.
  const resetAll = () => {
    filters
      .filter(isActive)
      .forEach((filter) =>
        filter.onChange(filter.defaultValue ?? filter.options[0]?.value),
      );
    if (extraActiveCount > 0) onResetExtra?.();
  };

  // Render the control row and, below it, the row of filters.
  return (
    <div className={cn("flex flex-col gap-1.5 print:hidden", className)}>
      <div className="flex flex-wrap items-center gap-2">
        {leading}
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          {search && <ExpandingSearch look={look} {...search} />}
          {hasPanel && (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((current) => !current)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors hover:border-gold hover:bg-gold-soft/60 focus-visible:outline-2 focus-visible:outline-gold",
                looks[look],
                (open || activeCount > 0) && "border-gold bg-gold-soft/40",
              )}
            >
              <FiltersIcon
                aria-hidden="true"
                className="size-4 text-gold-dark"
              />
              {filtersLabel}
              {activeCount > 0 && (
                <span className="grid size-4 place-items-center rounded-full bg-gold text-[10px] font-extrabold text-charcoal">
                  {activeCount}
                </span>
              )}
            </button>
          )}
        </div>
        {actions}
      </div>

      {open && hasPanel && (
        <div
          id={panelId}
          role="group"
          aria-label={filtersLabel}
          className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-end"
        >
          {filters.map((filter) => (
            <FilterDropdown
              key={filter.id}
              look={look}
              label={filter.label}
              value={filter.value}
              options={filter.options}
              onChange={filter.onChange}
              active={isActive(filter)}
            />
          ))}
          {panelExtra}
          {activeCount > 0 && (
            <button
              type="button"
              onClick={resetAll}
              className="self-start rounded-full px-2 py-1 text-[11px] font-bold text-gold-deep underline-offset-2 hover:underline sm:self-auto"
            >
              {resetLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
