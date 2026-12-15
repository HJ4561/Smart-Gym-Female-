// Import the search icon.
import { MdSearch } from "react-icons/md";
// Import shared pieces.
import Reveal from "../ui/Reveal";
import FilterChip from "../ui/FilterChip";
import FilterDropdown from "../ui/FilterDropdown";
import PanelCard from "../member-shared/PanelCard";
// Import the texts and helpers.
import { trainersText } from "../../data/member/trainers";

// Toolbar of the coach directory: the filter chips, the search, the sort order and one chip per specialty; "directory" is the state of the directory hook.
export default function TrainerToolbar({ directory }) {
  // Read the texts of the toolbar.
  const {
    filters,
    filterLabel,
    searchPlaceholder,
    searchLabel,
    sort,
    specialty,
  } = trainersText;

  // Render both rows inside one card.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {/* Filter chips with the number of coaches of each group. */}
          <div
            role="group"
            aria-label={filterLabel}
            className="scrollbar-none flex max-w-full gap-1 overflow-x-auto"
          >
            {filters.map((chip) => (
              <FilterChip
                key={chip.id}
                active={directory.filter === chip.id}
                onClick={() => directory.setFilter(chip.id)}
                className="px-3 py-1 text-[11px]"
              >
                {chip.label}
                {chip.id in directory.counts && ` (${directory.counts[chip.id]})`}
              </FilterChip>
            ))}
          </div>
          {/* Search field. */}
          <label className="relative flex h-8 min-w-0 flex-1 basis-52 items-center">
            <span className="sr-only">{searchLabel}</span>
            <MdSearch
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 size-4 text-gold-dark"
            />
            <input
              type="search"
              value={directory.query}
              onChange={(event) => directory.setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              className="h-full w-full rounded-lg border border-gold/40 bg-white pl-8 pr-3 text-xs outline-none transition-colors placeholder:text-muted focus:border-gold focus-visible:ring-2 focus-visible:ring-gold/40"
            />
          </label>
          {/* Sort order. */}
          <FilterDropdown
            look="member"
            label={sort.label}
            value={directory.sort}
            options={sort.options}
            onChange={directory.setSort}
          />
        </div>

        {/* One chip per specialty; the first chip clears the choice. */}
        {directory.specialties.length > 0 && (
          <div
            role="group"
            aria-label={specialty.groupLabel}
            className="scrollbar-none flex gap-1.5 overflow-x-auto pb-0.5"
          >
            <FilterChip
              active={directory.specialty === ""}
              onClick={() => directory.setSpecialty("")}
              className="px-3 py-1 text-[11px]"
            >
              {specialty.anyLabel}
            </FilterChip>
            {directory.specialties.map((item) => (
              <FilterChip
                key={item.key}
                active={directory.specialty === item.key}
                onClick={() => directory.setSpecialty(item.key)}
                className="px-3 py-1 text-[11px]"
              >
                {item.label}
              </FilterChip>
            ))}
          </div>
        )}
      </PanelCard>
    </Reveal>
  );
}
