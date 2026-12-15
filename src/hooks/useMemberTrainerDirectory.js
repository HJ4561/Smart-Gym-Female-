// Import React helpers.
import { useMemo, useState } from "react";
// Import the API call, the texts and the shared hooks.
import { getTrainers } from "../api/trainers.api";
import { trainersText } from "../data/member/trainers";
import { useDebouncedValue } from "./useDebouncedValue";
import { useRefreshableResource } from "./useRefreshableResource";

// Texts and options of the directory.
const { filters, sort: sortText, searchDelayMs } = trainersText;

// Tell whether a coach belongs to a filter chip; a chip without a matcher has no count.
const MATCHERS = {
  all: () => true,
  accepting: (trainer) => trainer.accepting,
  verified: (trainer) => trainer.verified,
};

// Price used to order the coaches: a coach without a price comes last.
const priceKey = (trainer) =>
  trainer.rate > 0 ? trainer.rate : Number.MAX_SAFE_INTEGER;

// Order of the coaches for every sort option; the name settles a tie.
const SORTERS = {
  rating: (a, b) =>
    b.rating - a.rating ||
    b.reviews - a.reviews ||
    a.name.localeCompare(b.name),
  experience: (a, b) => b.years - a.years || a.name.localeCompare(b.name),
  price: (a, b) => priceKey(a) - priceKey(b) || a.name.localeCompare(b.name),
  name: (a, b) => a.name.localeCompare(b.name),
};

// Own the filter chip, the search text, the specialty and the sort order of the member coach directory.
// "trainers" is the whole list; it feeds the chip counts and the specialty chips, while the visible coaches come from a request that carries the search and the filters.
export function useMemberTrainerDirectory(trainers) {
  // Selected filter chip, search text typed by the member, selected specialty (empty for any) and sort option.
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [sort, setSort] = useState("rating");
  const search = useDebouncedValue(query.trim(), searchDelayMs);

  // The chip decides which flag is sent; an empty value, and the first sort option that the browser applies anyway, are left out of the request.
  const chipParam = filters.find((chip) => chip.id === filter)?.param;
  const params = {
    q: search || undefined,
    verified: chipParam === "verified" || undefined,
    accepting: chipParam === "accepting" || undefined,
    open: chipParam === "open" || undefined,
    specialty: specialty || undefined,
    sort: sort !== sortText.options[0].value && sortText.serverValues.includes(sort) ? sort : undefined,
  };
  // Load the narrowed list; a changed search or filter cancels the older request.
  const list = useRefreshableResource(getTrainers, params);

  // The counts of the chips follow from the whole list.
  const counts = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(MATCHERS).map(([id, matches]) => [
          id,
          trainers.filter(matches).length,
        ]),
      ),
    [trainers],
  );

  // Every specialty of the list once, whatever its capitalisation, in alphabetical order; the key is the text that is sent.
  const specialties = useMemo(() => {
    const unique = new Map();
    trainers.forEach((trainer) =>
      trainer.specialties.forEach(
        (name) =>
          unique.has(name.toLowerCase()) ||
          unique.set(name.toLowerCase(), name),
      ),
    );
    return [...unique.values()]
      .map((label) => ({ key: label, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [trainers]);

  // Put the answer in the chosen order; the name settles a tie and an unsent option such as the name order is applied here.
  const visible = useMemo(() => {
    const sorter = SORTERS[sort] ?? SORTERS.rating;
    return [...(list.data ?? [])].sort(sorter);
  }, [list.data, sort]);

  // Expose the state, the counts, the specialties and the result.
  return {
    filter,
    setFilter,
    query,
    setQuery,
    specialty,
    setSpecialty,
    sort,
    setSort,
    counts,
    specialties,
    visible,
    loading: list.loading,
    error: list.error,
    reload: list.reload,
  };
}
