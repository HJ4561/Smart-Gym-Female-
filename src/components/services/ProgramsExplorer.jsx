// Import React memoisation.
import { useMemo } from "react";
// Import the search icon.
import { MdSearch } from "react-icons/md";
// Import shared pieces.
import Container from "../ui/Container";
import FilterChip from "../ui/FilterChip";
import Reveal from "../ui/Reveal";
import ServiceCard from "./ServiceCard";
// Import data.
import { servicesPrograms } from "../../data/services";

// Column widths and vertical offsets of one list item: one card per row on very narrow phones, two per row up to tablets, three per row on tablets and five per row on desktops; the widths subtract each column's share of the row gap. The offsets push alternate columns lower so the rows form a staggered, hand-placed rhythm without changing the row height.
const ITEM_CLASSES = [
  "w-full min-[360px]:w-[calc(50%-0.4rem)] md:w-[calc(33.333%-0.84rem)] lg:w-[calc(20%-1.02rem)]",
  "min-[360px]:max-md:even:translate-y-5",
  "md:max-lg:[&:nth-child(3n+2)]:translate-y-8 md:max-lg:[&:nth-child(3n)]:translate-y-3",
  "lg:[&:nth-child(5n+2)]:translate-y-6 lg:[&:nth-child(5n+3)]:translate-y-2 lg:[&:nth-child(5n+4)]:translate-y-8 lg:[&:nth-child(5n)]:translate-y-3",
].join(" ");

// Filterable and searchable collection of all programs; the filter state is owned by the parent page.
export default function ProgramsExplorer({
  category,
  onCategoryChange,
  query,
  onQueryChange,
}) {
  // Compute the visible programs only when the filters change.
  const programs = useMemo(() => {
    // Normalise the search text for a case-insensitive comparison.
    const text = query.trim().toLowerCase();
    // Keep the programs that match both the category and the search text.
    return servicesPrograms.items.filter((program) => {
      const matchesCategory =
        category === "all" || program.category === category;
      const haystack =
        `${program.title} ${program.badge} ${program.coach} ${program.description} ${program.level}`.toLowerCase();
      return matchesCategory && haystack.includes(text);
    });
  }, [category, query]);

  // Render the filter bar and the scattered photo cards.
  return (
    <section data-guide="programs" aria-label="Programs" className="py-8 md:py-10">
      <Container>
        {/* Filter bar: chips and search field share one line from the large breakpoint upwards. */}
        <div className="mb-5 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-3">
          {/* Category chips stay on a single line and scroll sideways when the space is too narrow. */}
          <Reveal
            from="left"
            role="group"
            aria-label="Filter programs"
            className="scrollbar-none -mx-4 flex min-w-0 gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:flex-1"
          >
            {servicesPrograms.filters.map((filter) => (
              <FilterChip
                key={filter.id}
                active={category === filter.id}
                onClick={() => onCategoryChange(filter.id)}
                className="px-2.5 py-1 text-[11px]"
              >
                {filter.label}
                {/* Show the total count on the "all" chip. */}
                {filter.id === "all" && ` (${servicesPrograms.items.length})`}
              </FilterChip>
            ))}
          </Reveal>
          {/* Compact search field that keeps its width beside the chips. */}
          <Reveal from="right" delay={0.15} className="relative w-full shrink-0 lg:w-56">
            <label htmlFor="program-search" className="sr-only">
              Search programs
            </label>
            <MdSearch
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted"
            />
            <input
              id="program-search"
              type="search"
              maxLength={100}
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={servicesPrograms.searchPlaceholder}
              className="h-7 w-full rounded-full border border-gold-soft bg-white pl-8 pr-2 text-[11px] focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40"
            />
          </Reveal>
        </div>

        {/* Live region announces result changes to screen readers. */}
        <div aria-live="polite">
          {programs.length === 0 ? (
            <p className="rounded-2xl bg-white p-6 text-center text-xs text-muted shadow-card">
              {servicesPrograms.emptyMessage}
            </p>
          ) : (
            // Cards wrap and stay centred, so an incomplete last row never leans to one side; they rise into the middle and then spread to their places.
            <ul className="mx-auto flex list-none flex-wrap items-start justify-center gap-x-3 gap-y-6 pb-10 md:gap-x-5 md:gap-y-8">
              {programs.map((program, position) => (
                <Reveal
                  as="li"
                  key={program.id}
                  from="gather"
                  delay={(position % 5) * 0.1}
                  className={ITEM_CLASSES}
                >
                  <ServiceCard
                    program={program}
                    // Use the position in the full list so a card keeps its number and photo proportion while filters change.
                    index={servicesPrograms.items.indexOf(program)}
                  />
                </Reveal>
              ))}
            </ul>
          )}
        </div>
      </Container>
    </section>
  );
}
