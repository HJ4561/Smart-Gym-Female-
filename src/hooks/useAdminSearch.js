// Import React helpers and the router hooks.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
// Import the route helper and the search call.
import { buildAdminMembersPath } from '../constants/routes';
import { searchAdmin } from '../api/adminShell.api';

// Shortest text that starts a search and the quiet time after the last key press.
const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 300;
// Result shown while nothing is searched.
const IDLE_RESULT = { status: 'idle', groups: [] };

// Own the global search of the top bar: the typed text, the debounced request, the result list with keyboard control and the Ctrl+K shortcut.
export function useAdminSearch() {
  // Router function used to open a page.
  const navigate = useNavigate();
  // The address changes when a page opens, which closes the list.
  const location = useLocation();
  // References to the input (for the shortcut) and to the whole search box (for clicks outside).
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  // Timer of the debounce and controller of the request that is running.
  const timerRef = useRef(null);
  const controllerRef = useRef(null);
  // Text typed by the administrator, the result of the last search, the open flag and the highlighted row.
  const [query, setQueryText] = useState('');
  const [result, setResult] = useState(IDLE_RESULT);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  // Address that was current when the list was last allowed to stay open.
  const [openedAt, setOpenedAt] = useState(location.key);

  // Close the list whenever the address changes (state is adjusted during rendering, which avoids an extra effect).
  if (openedAt !== location.key) {
    setOpenedAt(location.key);
    setOpen(false);
    setActiveIndex(-1);
  }

  // Cancel the waiting timer and the running request.
  const cancelPending = useCallback(() => {
    clearTimeout(timerRef.current);
    controllerRef.current?.abort();
    controllerRef.current = null;
  }, []);

  // Rows of all groups in display order; arrow keys move over this flat list.
  const items = useMemo(() => result.groups.flatMap((group) => group.items), [result.groups]);

  // Change the typed text and start the debounced search.
  const setQuery = useCallback(
    (value) => {
      setQueryText(value);
      // Every key press cancels the previous search, so a late answer can never reopen the list.
      cancelPending();
      setActiveIndex(-1);
      const text = value.trim();
      // Short or empty text sends no request and closes the list.
      if (text.length < MIN_QUERY_LENGTH) {
        setResult(IDLE_RESULT);
        setOpen(false);
        return;
      }
      // Show the searching message while the quiet time runs and the request is on its way.
      setResult({ status: 'loading', groups: [] });
      setOpen(true);
      timerRef.current = setTimeout(() => {
        const controller = new AbortController();
        controllerRef.current = controller;
        searchAdmin(text, { signal: controller.signal })
          .then((groups) => {
            if (!controller.signal.aborted) setResult({ status: 'ready', groups });
          })
          .catch((error) => {
            if (error?.name === 'AbortError' || controller.signal.aborted) return;
            setResult({ status: 'error', groups: [] });
          });
      }, DEBOUNCE_MS);
    },
    [cancelPending],
  );

  // Stop any pending search when the top bar unmounts.
  useEffect(() => cancelPending, [cancelPending]);

  // Focus the field with Ctrl+K (Cmd+K on Mac) for the lifetime of the top bar.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close the list when the administrator clicks anywhere outside the search box.
  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open]);

  // Close the list and remove the highlight.
  const close = useCallback(() => {
    setOpen(false);
    setActiveIndex(-1);
  }, []);

  // Open the page of a chosen row and close the list.
  const choose = useCallback(
    (item) => {
      close();
      navigate(item.path);
    },
    [close, navigate],
  );

  // Open the list again when the field gets focus and a search text is waiting.
  const onFocus = useCallback(() => {
    if (query.trim().length >= MIN_QUERY_LENGTH && result.status !== 'idle') setOpen(true);
  }, [query, result.status]);

  // Keyboard control: arrows move the highlight, Escape closes; Enter is handled by the form submit.
  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      close();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    // Arrow keys never move the text cursor of the field.
    event.preventDefault();
    if (!open) {
      if (result.status !== 'idle') setOpen(true);
      return;
    }
    if (items.length === 0) return;
    // Move forward or backward and wrap around at the ends.
    const step = event.key === 'ArrowDown' ? 1 : -1;
    setActiveIndex((current) => (current + step + items.length) % items.length);
  };

  // Open the highlighted row, or the member directory with the typed text when no row is highlighted.
  const submit = (event) => {
    event.preventDefault();
    const highlighted = open ? items[activeIndex] : undefined;
    cancelPending();
    if (highlighted) {
      choose(highlighted);
    } else {
      close();
      navigate(buildAdminMembersPath(query));
    }
    inputRef.current?.blur();
  };

  return { query, setQuery, submit, inputRef, containerRef, open, status: result.status, groups: result.groups, activeIndex, onKeyDown, onFocus, choose, close };
}
