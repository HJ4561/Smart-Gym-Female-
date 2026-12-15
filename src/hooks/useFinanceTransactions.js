// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the API call.
import { getAdminTransactions } from '../api/adminFinance.api';

// Quiet time after the last key press before the search is sent.
const SEARCH_DEBOUNCE_MS = 400;
// Result before the first page has arrived.
const EMPTY_PAGE = { rows: [], total: 0, pages: 1 };
// Filters that are not set.
const NO_FILTERS = { type: '', status: '', from: '', to: '' };

// Own the server paged ledger: the page, the search text, the filters (type, status and dates) and the requests that follow them.
// The rows of the previous page stay on screen while the next ones load, so the table never flashes.
export function useFinanceTransactions() {
  // Page number, the text of the search field and the text that was sent after the quiet time.
  const [page, setPageState] = useState(1);
  const [query, setQueryText] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  // Type, status and date filters; an empty text means "no filter".
  const [filters, setFilters] = useState(NO_FILTERS);
  // The text that was sent last, so a search that did not change never resets the page.
  const sentQueryRef = useRef('');
  // Result of the last request and the flags of the requests.
  const [state, setState] = useState({ ...EMPTY_PAGE, loading: true, fetching: true, error: null });
  // Counter that is increased to send the same request again.
  const [attempt, setAttempt] = useState(0);

  // Send the search text only after the quiet time; a changed text goes back to the first page together with the new request.
  useEffect(() => {
    const timer = setTimeout(() => {
      const text = query.trim();
      if (text === sentQueryRef.current) return;
      sentQueryRef.current = text;
      setDebouncedQuery(text);
      setPageState(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  // Request the page whenever the page, the sent search text, a filter or the attempt change; an older request is cancelled.
  useEffect(() => {
    const controller = new AbortController();
    // Keep the old rows and only mark the request as running.
    setState((current) => ({ ...current, fetching: true, error: null }));
    getAdminTransactions({ page, q: debouncedQuery, ...filters, signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted) return;
        setState({ rows: result.rows, total: result.total, pages: result.pages, loading: false, fetching: false, error: null });
        // The backend may correct the page number, for example after the last page became empty.
        if (result.page !== page) setPageState(result.page);
      })
      .catch((error) => {
        if (controller.signal.aborted || error?.name === 'AbortError') return;
        setState((current) => ({ ...current, loading: false, fetching: false, error }));
      });
    return () => controller.abort();
  }, [page, debouncedQuery, filters, attempt]);

  // Change the page.
  const setPage = useCallback((value) => setPageState(value), []);
  // Change the text of the search field; the request follows after the quiet time.
  const setQuery = useCallback((value) => setQueryText(value), []);
  // Change one filter; every change goes back to the first page.
  const setFilter = useCallback((name, value) => {
    setFilters((current) => (current[name] === value ? current : { ...current, [name]: value }));
    setPageState(1);
  }, []);
  // Put the search and every filter back to "all".
  const reset = useCallback(() => {
    setQueryText('');
    setFilters(NO_FILTERS);
    setPageState(1);
  }, []);
  // Send the current request again after a failure.
  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  return { rows: state.rows, total: state.total, page, pages: state.pages, setPage, query, setQuery, filters, setFilter, reset, loading: state.loading, fetching: state.fetching, error: state.error, reload };
}
