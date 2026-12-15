// Import icons.
import { MdSearch, MdClose } from 'react-icons/md';
// Import the class merging helper.
import { cn } from '../../utils/cn';
import { t as tr } from '../../i18n/translate';

// Rounded search field of an admin list; a clear button appears while there is text.
export default function AdminSearchField({ value, onChange, placeholder, label, className, children }) {
  // Render the field; "children" can hold an extra control placed on the right edge.
  return (
    <div className={cn('relative w-full', className)}>
      <MdSearch aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gold-dark" />
      <input
        type="text"
        maxLength={100}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="h-9 w-full rounded-full bg-white pl-9 pr-9 text-xs shadow-card placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-gold/40"
      />
      {value ? (
        <button type="button" aria-label={tr("Clear search")} onClick={() => onChange('')} className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-alabaster hover:text-charcoal">
          <MdClose aria-hidden="true" className="size-4" />
        </button>
      ) : (
        children
      )}
    </div>
  );
}
