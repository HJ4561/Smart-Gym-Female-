// Import the class merging helper.
import { cn } from '../../utils/cn';
import { t as tr } from '../../i18n/translate';

// Small circular loading indicator used for form submission and lazy page loading.
export default function Spinner({ className }) {
  // Render an accessible spinner that announces a loading state to screen readers.
  return (
    <span
      role="status"
      aria-label={tr("Loading")}
      className={cn(
        'inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent',
        className,
      )}
    />
  );
}
