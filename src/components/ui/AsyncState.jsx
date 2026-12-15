// Import icons.
import { MdRefresh } from 'react-icons/md';
// Import shared pieces.
import Spinner from './Spinner';
import Button from './Button';
import { t as tr } from '../../i18n/translate';

// Render the right placeholder while data is loading, when a request failed or when the list is empty; otherwise render the children.
export default function AsyncState({
  // True while the request is running.
  loading,
  // Error object of a failed request, or null.
  error,
  // True when the request succeeded but returned nothing to show.
  empty = false,
  // Called when the visitor presses the retry button.
  onRetry,
  // Texts shown for each state.
  loadingLabel = 'Loading...',
  errorMessage = tr('We could not load this content right now.'),
  emptyMessage = tr('Nothing to show yet.'),
  // Content rendered when data is available.
  children,
}) {
  // Show a shimmering placeholder while the request is running; the label stays readable for everyone.
  if (loading) {
    return (
      <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-card">
        <div aria-hidden="true" className="flex flex-col gap-2">
          <span className="skeleton h-3 w-2/5" />
          <span className="skeleton h-3 w-full" />
          <span className="skeleton h-3 w-4/5" />
        </div>
        <p className="flex items-center justify-center gap-2 text-xs text-muted">
          <Spinner className="size-4 text-gold" />
          {loadingLabel}
        </p>
      </div>
    );
  }

  // Show a message with a retry button when the request failed.
  if (error) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl bg-white p-6 text-center shadow-card">
        <p className="text-xs text-muted">{errorMessage}</p>
        {onRetry && (
          <Button type="button" size="sm" variant="dark" onClick={onRetry} icon={<MdRefresh aria-hidden="true" />}>
            {tr("Try again")}
          </Button>
        )}
      </div>
    );
  }

  // Show a calm message when the request returned an empty list.
  if (empty) {
    return <p className="rounded-2xl bg-white p-6 text-center text-xs text-muted shadow-card">{emptyMessage}</p>;
  }

  // Render the real content.
  return children;
}
