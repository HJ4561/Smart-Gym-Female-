// Import React helpers.
import { useMemo, useState } from 'react';
// Import the API call, the texts, the builder of the category chips and the shared hooks.
import { getProducts } from '../api/shop.api';
import { shopText } from '../data/member/shop';
import { buildCategoryChips } from '../utils/buildShopModel';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Own the category, the featured choice, the availability, the sort order and the search text of the shop.
// "products" is the list that the page shows without filters; it feeds the category chips, while the visible products come from a request that carries the search and the filters.
export function useShopCatalog(products) {
  // Selected category chip.
  const [selected, setSelected] = useState('all');
  // Selected featured choice, availability and sort order; an empty value means "not sent".
  const [featured, setFeatured] = useState('');
  const [availability, setAvailability] = useState('');
  const [sort, setSort] = useState('');
  // Search text typed by the member.
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), shopText.searchDelayMs);
  const includeSoldOut = availability === 'all';

  // Load the narrowed list; an unset filter is left out of the request and a changed filter cancels the older request.
  const list = useRefreshableResource(getProducts, {
    q: search || undefined,
    category: selected === 'all' ? undefined : selected,
    featured: featured === 'featured' || undefined,
    includeSoldOut: includeSoldOut || undefined,
    sort: sort || undefined,
  });

  // Category chips are derived from the products, so the shop never shows an empty chip; sold-out products add their categories while they are listed.
  const chips = useMemo(() => buildCategoryChips(includeSoldOut ? [...products, ...(list.data ?? [])] : products), [products, includeSoldOut, list.data]);
  // A selection whose category disappeared after a reload falls back to the chip that shows everything.
  const category = chips.some((chip) => chip.id === selected) ? selected : 'all';

  // Expose the state and the result.
  return {
    category,
    setCategory: setSelected,
    featured,
    setFeatured,
    availability,
    setAvailability,
    sort,
    setSort,
    query,
    setQuery,
    chips,
    visible: list.data ?? [],
    loading: list.loading,
    error: list.error,
    reload: list.reload,
    refresh: list.refresh,
  };
}
