// Import React helpers.
import { useState } from 'react';
// Import the API calls, the texts and the shared hooks.
import { deleteAdminReview, getAdminReviews } from '../api/adminReviews.api';
import { adminReviewsText } from '../data/admin/reviews';
import { useActionNotice } from './useActionNotice';
import { useAdminMutation } from './useAdminMutation';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Delay of the search in milliseconds.
const SEARCH_DELAY_MS = 300;

// Own the reviews page: the kind tab, the search, the status and rating filters, the server page and the removal of a review.
// The backend applies every filter, so the list always shows the page the backend returned.
export function useAdminReviews() {
  const [type, setType] = useState('course');
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);
  const [status, setStatus] = useState('');
  const [rating, setRating] = useState('');
  const [page, setPage] = useState(1);
  // Review whose removal question is open, identified by its kind and id.
  const [deleting, setDeleting] = useState(null);

  // The page returns to the first one whenever the kind, the search or a filter changes.
  const pageKey = `${type}|${search}|${status}|${rating}`;
  const [lastKey, setLastKey] = useState(pageKey);
  if (pageKey !== lastKey) {
    setLastKey(pageKey);
    setPage(1);
    setDeleting(null);
  }

  const list = useRefreshableResource(getAdminReviews, { type, status, rating, q: search, page: pageKey === lastKey ? page : 1 });
  const mutation = useAdminMutation();
  const { notice, show } = useActionNotice();

  // Open the removal question of a review.
  const requestDelete = (review) => {
    mutation.reset();
    setDeleting({ type: review.type, id: review.id });
  };
  // Close the removal question.
  const cancelDelete = () => {
    mutation.reset();
    setDeleting(null);
  };
  // Delete the review; on success the list reloads quietly so the numbers and the page stay right, and a refusal stays next to the question.
  const confirmDelete = async (review) => {
    const result = await mutation.run(() => deleteAdminReview({ type: review.type, id: review.id }));
    if (!result.ok) return;
    setDeleting(null);
    show('success', adminReviewsText.messages.deleted);
    list.refresh();
  };

  return {
    type,
    setType,
    query,
    setQuery,
    status,
    setStatus,
    rating,
    setRating,
    page: list.data?.page ?? page,
    setPage,
    pageCount: list.data?.pages ?? 1,
    total: list.data?.count ?? 0,
    counts: list.data?.counts ?? { course: 0, trainer: 0 },
    items: list.data?.items ?? [],
    loading: list.loading,
    error: list.error,
    reload: list.reload,
    deleting,
    requestDelete,
    cancelDelete,
    confirmDelete,
    deleteBusy: mutation.busy,
    deleteError: mutation.error,
    notice,
  };
}
