// Import React helpers and the search icon.
import { useId } from 'react';
import { MdSearch } from 'react-icons/md';
// Import the hook, the result list and the texts.
import AdminSearchResults from './AdminSearchResults';
import { useAdminSearch } from '../../hooks/useAdminSearch';
import { adminLayoutText } from '../../data/admin/layout';

// Search field of the top bar: typing shows live results, Enter opens the highlighted row or the member directory, and Ctrl+K focuses the field.
export default function AdminSearchBox() {
  // Get the typed text, the result state and the handlers.
  const { query, setQuery, submit, inputRef, containerRef, open, status, groups, activeIndex, onKeyDown, onFocus, choose } = useAdminSearch();
  // Identifier that links the field to its result list for assistive technology.
  const listId = useId();
  // Identifier of the highlighted row, or nothing when no row is highlighted.
  const activeId = open && activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined;

  // Render the field inside a form so Enter submits it.
  return (
    <form ref={containerRef} role="search" onSubmit={submit} className="relative hidden w-48 sm:block md:w-64">
      <MdSearch aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-gold-dark" />
      <input
        ref={inputRef}
        type="search"
        maxLength={100}
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={activeId}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        placeholder={adminLayoutText.searchPlaceholder}
        aria-label={adminLayoutText.searchLabel}
        className="h-8 w-full rounded-full bg-white pl-8 pr-14 text-xs shadow-card placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-gold/40"
      />
      <kbd aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-md bg-alabaster px-1.5 py-0.5 font-sans text-[9px] font-bold text-muted md:block">
        {adminLayoutText.searchShortcut}
      </kbd>
      {/* The result list only exists while it is open. */}
      {open && <AdminSearchResults listId={listId} status={status} groups={groups} activeIndex={activeIndex} onChoose={choose} />}
    </form>
  );
}
