// Import the status icons.
import { MdCheckCircle, MdOutlineErrorOutline, MdInfoOutline } from 'react-icons/md';
// Import the class merging helper.
import { cn } from '../../utils/cn';

// Inline success or error message shown after a form submission.
export default function FormAlert({ status, message, className }) {
  // Render nothing until the form has a result to report.
  if (!message || status === 'idle') return null;
  // Determine the kind of result to pick colours and icon; informational messages are calm and never interrupt assistive technology.
  const isSuccess = status === 'success';
  const isInfo = status === 'info';
  const Icon = isSuccess ? MdCheckCircle : isInfo ? MdInfoOutline : MdOutlineErrorOutline;
  // Render a live region so assistive technology announces the result.
  return (
    <p
      role={isSuccess || isInfo ? 'status' : 'alert'}
      className={cn(
        'flex items-start gap-1.5 rounded-xl px-3 py-2 text-xs font-medium',
        isSuccess ? 'bg-emerald-50 text-emerald-800' : isInfo ? 'bg-gold-soft text-charcoal' : 'bg-red-50 text-red-700',
        className,
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  );
}
