// Import React helpers.
import { useMemo, useState } from 'react';
// Import the API call, the model helpers, the texts and the shared hooks.
import { getCoachCourses } from '../api/coachCourses.api';
import { COACH_COURSE_TABS, countCoursesByTab, matchesCourseTab } from '../utils/buildCoachCourseModel';
import { coachCoursesText } from '../data/coach/courses';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Quiet time in milliseconds after the last key press before the search is sent.
const SEARCH_DELAY_MS = 350;
// Counts of a list that has not been loaded yet.
const NO_COUNTS = countCoursesByTab([]);

// Own the course list of the coach: the selected tab, the search text, the category and the level, the courses the backend returns for them,
// the category names and the number of courses of every tab.
export function useCoachCourses() {
  const [tab, setTab] = useState(COACH_COURSE_TABS[0].id);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);
  const status = COACH_COURSE_TABS.find((item) => item.id === tab)?.status ?? '';
  const filters = { q: search, category, level };

  // The courses of the open tab follow the status of the tab, the search text, the category and the level.
  const list = useRefreshableResource(getCoachCourses, { ...filters, status });
  // The same filters without the status give the number of courses of every tab.
  const tabTotals = useRefreshableResource(getCoachCourses, filters);

  // Keep the last counts on screen while a newer answer is on its way.
  const [counts, setCounts] = useState(NO_COUNTS);
  const [countsSource, setCountsSource] = useState(null);
  if (tabTotals.data && tabTotals.data !== countsSource) {
    setCountsSource(tabTotals.data);
    setCounts(countCoursesByTab(tabTotals.data.courses));
  }

  const courses = useMemo(() => list.data?.courses ?? [], [list.data]);
  const visible = useMemo(() => courses.filter((course) => matchesCourseTab(course, tab)), [courses, tab]);

  // Category names of the answer; the chosen category stays selectable while the answer holds none.
  const categoryNames = useMemo(() => {
    const names = list.data?.categories ?? tabTotals.data?.categories ?? [];
    return category && !names.includes(category) ? [...names, category] : names;
  }, [list.data, tabTotals.data, category]);
  const categoryOptions = useMemo(() => [{ value: '', label: coachCoursesText.filters.category.allLabel }, ...categoryNames.map((name) => ({ value: name, label: name }))], [categoryNames]);

  // The first-use state belongs only to a coach whose unfiltered list of the first tab is empty.
  const filtering = search !== '' || category !== '' || level !== '';
  const hasCourses = courses.length > 0 || filtering || tab !== COACH_COURSE_TABS[0].id || counts.all > 0;

  return {
    courses,
    hasCourses,
    categories: categoryNames,
    categoryOptions,
    visible,
    counts,
    tab,
    setTab,
    query,
    setQuery,
    category,
    setCategory,
    level,
    setLevel,
    filtering,
    loading: list.loading,
    error: list.error,
    reload: () => {
      list.reload();
      tabTotals.reload();
    },
  };
}
