// Import shared pieces and hooks.
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';
import SmartImage from '../ui/SmartImage';
import { useApiResource } from '../../hooks/useApiResource';
import { getAdminRegistrationDetail } from '../../api/adminRegistrations.api';
// Import texts and helpers.
import { adminRegistrationsText } from '../../data/admin/registrations';
import { formatMoney } from '../../utils/formatMoney';

// One label and value pair of the details.
function Fact({ label, value, wide = false }) {
  return (
    <div className={wide ? 'col-span-2 min-w-0' : 'min-w-0'}>
      <dt className="text-[9px] font-bold uppercase tracking-wider text-muted">{label}</dt>
      <dd className="break-words text-[11px] font-semibold">{value}</dd>
    </div>
  );
}

// Dialog with the address, the larger photo and the payment details of one signup; the details load when the dialog opens and have their own retry.
export default function RegistrationDetails({ registration, onClose }) {
  // Read the texts of the dialog.
  const { details, table } = adminRegistrationsText;
  const { labels } = details;
  // Load the details of the signup.
  const { data, loading, error, reload } = useApiResource(getAdminRegistrationDetail, { id: registration.id });
  // A value the backend did not send shows a dash.
  const show = (value) => (value === null || value === undefined || value === '' ? table.missing : value);

  // Choose what the dialog holds: a spinner while loading, the error line with a retry button, or the details.
  let content;
  if (loading) {
    content = (
      <div className="flex items-center gap-2 rounded-xl bg-gold-soft/40 p-3 text-xs text-muted">
        <Spinner className="size-4 text-gold" />
        {details.loading}
      </div>
    );
  } else if (error || !data) {
    content = (
      <div role="alert" className="flex flex-wrap items-center gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
        <span>{details.error}</span>
        <Button type="button" size="xs" variant="dark" onClick={reload}>
          {details.retry}
        </Button>
      </div>
    );
  } else {
    content = (
      <div className="flex flex-col gap-3 sm:flex-row">
        {data.photoUrl && (
          <div className="size-28 shrink-0 overflow-hidden rounded-xl bg-alabaster">
            <SmartImage src={data.photoUrl} alt={details.photoAlt} />
          </div>
        )}
        <dl className="grid min-w-0 flex-1 grid-cols-2 gap-2.5">
          <Fact label={labels.address} value={show(data.address)} wide />
          <Fact label={labels.age} value={show(data.age)} />
          <Fact label={labels.gender} value={show(data.gender)} />
          <Fact label={labels.paymentId} value={show(data.paymentId)} wide />
          <Fact label={labels.amount} value={data.amount === null ? table.missing : `${table.currency} ${formatMoney(data.amount)}`} />
          <Fact label={labels.paymentStatus} value={show(data.paymentStatus)} />
        </dl>
      </div>
    );
  }

  // Render the dialog; it closes with the cross, a click outside or the Escape key.
  return (
    <Modal title={details.title} description={registration.fullName} size="md" onClose={onClose}>
      {content}
    </Modal>
  );
}
