// Import React helpers.
import { useMemo, useState } from 'react';
// Import the API calls, the texts and the shared hooks.
import { getCoachStudents } from '../api/coachStudents.api';
import { getCoachCourses } from '../api/coachCourses.api';
import { coachStudentsText } from '../data/coach/students';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Delay of the search in milliseconds.
const SEARCH_DELAY_MS = 300;
// Number of rows on a page.
const { pageSize } = coachStudentsText.pagination;

// Own the students page: the tab, the search text and the course and status filters, the rows the backend returns for them, the page and the rows that are shown.
// The backend does the searching and the filtering; the filters belong to the courses tab, so the clients tab sends the search text alone.
export function useCoachStudents() {
  const [tab, setTab] = useState('courses');
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query, SEARCH_DELAY_MS);
  const [course, setCourse] = useState('all');
  const [status, setStatus] = useState('all');
  const list = useRefreshableResource(getCoachStudents, {
    q: search,
    course: tab === 'courses' && course !== 'all' ? course : '',
    status: tab === 'courses' && status !== 'all' ? status : '',
  });
  // The courses of the coach fill the course filter, so every course stays in the list even when the chosen filters match nobody.
  const courses = useRefreshableResource(getCoachCourses);

  const enrolments = useMemo(() => list.data?.enrolments ?? [], [list.data]);
  const clients = useMemo(() => list.data?.clients ?? [], [list.data]);
  const courseOptions = useMemo(
    () => [
      { value: 'all', label: coachStudentsText.filters.course.all },
      ...(courses.data?.courses ?? []).filter((item) => item.id !== null && item.title).map((item) => ({ value: String(item.id), label: item.title })).sort((a, b) => a.label.localeCompare(b.label)),
    ],
    [courses.data],
  );
  // Numbers on the tabs; the last answer stays visible while a new one is on its way.
  const [counts, setCounts] = useState({ courses: 0, clients: 0 });
  if (list.data && (counts.courses !== enrolments.length || counts.clients !== clients.length)) setCounts({ courses: enrolments.length, clients: clients.length });
  // The filters belong to the courses tab only.
  const filtering = tab === 'courses' && (course !== 'all' || status !== 'all');
  const rows = tab === 'courses' ? enrolments : clients;

  // Browser page; it returns to the first page whenever the tab, the search text or a filter changes.
  const [page, setPage] = useState(1);
  const pageKey = `${tab}|${search}|${course}|${status}`;
  const [lastKey, setLastKey] = useState(pageKey);
  if (pageKey !== lastKey) {
    setLastKey(pageKey);
    setPage(1);
  }
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return {
    tab,
    setTab,
    query,
    setQuery,
    searching: search.trim() !== '',
    filtering,
    course,
    setCourse,
    status,
    setStatus,
    courseOptions,
    counts,
    visible,
    total: rows.length,
    page: currentPage,
    setPage,
    pageCount,
    loading: list.loading,
    error: list.error,
    reload: list.reload,
  };
}
