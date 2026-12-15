// Import React helpers.
import { useMemo, useState } from 'react';

// Filter, search and paginate a list on the client: the current filter chip, the search text and the page number live here.
// "matchesFilter(item, filterId)" tells whether an item belongs to a chip and "searchText(item)" returns the text that the search looks into.
// "resetKey" is any other value (for example a second filter) whose change should also return the list to the first page.
export function usePagedList({ items, pageSize, initialFilter, matchesFilter, searchText, resetKey = '' }) {
  // Selected chip, search text and page number (starting at 1).
  const [filter, setFilter] = useState(initialFilter);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  // Return to the first page whenever the chip, the search text or the reset key changes.
  const filterKey = `${filter}|${query}|${resetKey}`;
  const [lastFilterKey, setLastFilterKey] = useState(filterKey);
  if (filterKey !== lastFilterKey) {
    setLastFilterKey(filterKey);
    setPage(1);
  }

  // Items that match the chip and the search text.
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => matchesFilter(item, filter) && (!needle || searchText(item).toLowerCase().includes(needle)));
  }, [items, filter, query, matchesFilter, searchText]);

  // Pagination: there is always one page, and the current page never exceeds the last one.
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * pageSize;

  // Expose the state and the visible slice.
  return { filter, setFilter, query, setQuery, page: currentPage, setPage, pageCount, firstIndex, total: filtered.length, visible: filtered.slice(firstIndex, firstIndex + pageSize) };
}
