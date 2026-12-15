// Import React helpers.
import { useState } from 'react';
// Import the API call, the texts and the shared hooks.
import { getCoachReviews } from '../api/coachReviews.api';
import { coachReviewsText } from '../data/coach/reviews';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Number of reviews on a page and the delay of the search in milliseconds.
const { pageSize } = coachReviewsText.pagination;
const SEARCH_DELAY_MS = 300;

// Own the reviews page: the search text, the rating and the day range, the reviews the backend returns for them, the two tiles and the browser page of the list.
// The tiles come from the answer without filters, so they stay the same while the list is narrowed.
export function useCoachReviews() {
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query, SEARCH_DELAY_MS);
  const [rating, setRating] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  // A range whose first day is after its last day is not sent until it is corrected.
  const rangeInvalid = Boolean(from && to && from > to);
  const list = useRefreshableResource(getCoachReviews, { q: search, rating, from: rangeInvalid ? '' : from, to: rangeInvalid ? '' : to });
  const overall = useRefreshableResource(getCoachReviews);
  const reviews = list.data?.reviews ?? [];
  const dateFilterCount = (from ? 1 : 0) + (to ? 1 : 0);

  // Browser page; it returns to the first page whenever the search text or a filter changes.
  const [page, setPage] = useState(1);
  const pageKey = `${search}|${rating}|${from}|${to}`;
  const [lastKey, setLastKey] = useState(pageKey);
  if (pageKey !== lastKey) {
    setLastKey(pageKey);
    setPage(1);
  }
  const pageCount = Math.max(1, Math.ceil(reviews.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = reviews.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return {
    query,
    setQuery,
    rating,
    setRating,
    from,
    setFrom,
    to,
    setTo,
    rangeInvalid,
    dateFilterCount,
    clearDates: () => {
      setFrom('');
      setTo('');
    },
    filtering: search.trim() !== '' || rating !== '' || dateFilterCount > 0,
    overall: overall.data,
    overallLoading: overall.loading,
    overallError: overall.error,
    visible,
    total: reviews.length,
    page: currentPage,
    setPage,
    pageCount,
    loading: list.loading,
    error: list.error,
    reload: () => {
      list.reload();
      overall.reload();
    },
  };
}
