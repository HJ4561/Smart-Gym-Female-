// Import React helpers.
import { useMemo, useState } from 'react';
// Import the API call, the texts that define the defaults, the category helper and the shared hooks.
import { getCourseList } from '../api/courses.api';
import { coursesText } from '../data/member/courses';
import { buildCategoryChips } from '../utils/buildCourseModel';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Compare two texts without regard to case.
const compareText = (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' });

// Order the courses by the chosen criterion without changing the original list.
function sortCourses(courses, sort) {
  // Copy first, because Array.sort changes the array it is called on.
  const list = [...courses];
  switch (sort) {
    case 'duration':
      // Ongoing courses have no end, so they come last.
      return list.sort((a, b) => (a.weeks || Infinity) - (b.weeks || Infinity) || compareText(a.title, b.title));
    case 'price':
      return list.sort((a, b) => a.price - b.price || compareText(a.title, b.title));
    case '-price':
      return list.sort((a, b) => b.price - a.price || compareText(a.title, b.title));
    case 'name':
      return list.sort((a, b) => compareText(a.title, b.title));
    case 'rating':
    case 'newest':
      // The backend decides these orders and the answer is kept as it came.
      return list;
    default:
      // Featured courses come first, then everything is ordered by title.
      return list.sort((a, b) => Number(b.featured) - Number(a.featured) || compareText(a.title, b.title));
  }
}

// Own the level, the category, the featured choice, the sort order and the search text of the marketplace.
// "courses" is the whole list; it feeds the category chips, while the visible courses come from a request that carries the search and the filters.
export function useCourseCatalog(courses) {
  // Selected level chip.
  const [level, setLevel] = useState('all');
  // Selected category chip.
  const [category, setCategory] = useState('all');
  // Selected featured choice: "all" or "featured".
  const [featured, setFeatured] = useState('all');
  // Selected sort order.
  const [sort, setSort] = useState(coursesText.defaultSort);
  // Search text typed by the member.
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), coursesText.searchDelayMs);

  // Category chips follow from the categories of the whole list.
  const categories = useMemo(() => buildCategoryChips(courses), [courses]);

  // Load the narrowed list; an unset filter is left out of the request and a changed filter cancels the older request.
  const list = useRefreshableResource(getCourseList, {
    q: search || undefined,
    category: category === 'all' ? undefined : category,
    level: level === 'all' ? undefined : level,
    featured: featured === 'featured' || undefined,
    sort: coursesText.serverSortValues.includes(sort) ? sort : undefined,
  });

  // Put the answer in the chosen order.
  const visible = useMemo(() => sortCourses(list.data ?? [], sort), [list.data, sort]);

  // Return every filter to its starting value.
  const reset = () => {
    setLevel('all');
    setCategory('all');
    setFeatured('all');
    setSort(coursesText.defaultSort);
    setQuery('');
  };

  // Expose the state, the result and the actions.
  return {
    level,
    setLevel,
    category,
    setCategory,
    featured,
    setFeatured,
    sort,
    setSort,
    query,
    setQuery,
    categories,
    visible,
    loading: list.loading,
    error: list.error,
    reload: list.reload,
    reset,
  };
}
