// Import the router link and the shared pieces.
import { Link } from 'react-router-dom';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import { useApiResource } from '../../hooks/useApiResource';
import { getAdminMemberFile } from '../../api/adminMembers.api';
// Import texts and helpers.
import { adminMembersText } from '../../data/admin/members';
import { formatCalendarDate, formatTimeRemaining } from '../../utils/formatTimeRemaining';
import { formatGymClock, formatGymDateTime } from '../../utils/formatSessionTime';
import { formatMoney } from '../../utils/formatMoney';
import { humanizeStatus } from '../../utils/buildMemberModel';
import { buildAdminMemberLookupPath } from '../../constants/routes';

// One label and value pair of the profile.
function Fact({ label, value }) {
  return (
    <div className="min-w-0">
      <dt className="text-[9px] font-bold uppercase tracking-wider text-muted">{label}</dt>
      <dd className="break-words text-[11px] font-semibold">{value}</dd>
    </div>
  );
}

// Heading of a section of the file.
function SectionTitle({ children }) {
  return <h3 className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{children}</h3>;
}

// Dialog with the file of one member: the profile, the pass and visits, the facilities, the recent payments and the recent visits; it loads once and has its own retry.
// "buildLookupPath" makes the address of the link to the entrance or the lookup desk; an empty text hides the link.
export default function MemberFile({ member, onClose, buildLookupPath = buildAdminMemberLookupPath }) {
  // Read the texts of the dialog.
  const { file, statuses, table } = adminMembersText;
  const { labels } = file;
  // Load the file of the member.
  const { data, loading, error, reload } = useApiResource(getAdminMemberFile, { id: member.id });
  // Contact line under the name; it uses the row that is already known, so the dialog has a heading while the file loads.
  const contact = [member.email, member.phone].filter(Boolean).join(' · ');

  // Choose what the dialog shows: the spinner, the error line with a retry button or the file.
  let body;
  if (loading) {
    body = (
      <div className="flex items-center gap-2 py-4 text-xs text-muted">
        <Spinner className="size-4 text-gold" />
        {file.loading}
      </div>
    );
  } else if (error || !data) {
    body = (
      <div role="alert" className="flex flex-wrap items-center gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
        <span>{file.error}</span>
        <Button type="button" size="xs" variant="dark" onClick={reload}>
          {file.retry}
        </Button>
      </div>
    );
  } else {
    // Render the plain values that are known.
    const { row, passId, visitCount, facilities, payments, visits } = data;
    const status = statuses[row.status]?.label ?? humanizeStatus(row.status);
    // The reception desk finds a member by Iqama number first and by pass otherwise.
    const lookupPath = buildLookupPath({ iqama: row.iqama, pass: passId });
    body = (
      <>
        <dl className="grid grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-3">
          <Fact label={labels.plan} value={row.plan ?? table.noPlanLabel} />
          <Fact label={labels.status} value={status} />
          <Fact label={labels.expires} value={formatCalendarDate(row.expiryDate)} />
          <Fact label={labels.timeLeft} value={formatTimeRemaining(row.timeRemaining, row.status)} />
          <Fact label={labels.iqama} value={row.iqama || table.missing} />
          <Fact label={labels.pass} value={passId || table.missing} />
          <Fact label={labels.active} value={row.isActive ? file.accountActive : file.accountDeactivated} />
          <Fact label={labels.created} value={formatCalendarDate(row.createdAt)} />
          {visitCount !== null && <Fact label={labels.visits} value={visitCount} />}
          <Fact label={labels.email} value={row.email || table.missing} />
          <Fact label={labels.phone} value={row.phone || table.missing} />
        </dl>
        {facilities.length > 0 && (
          <section className="flex flex-col gap-1.5">
            <SectionTitle>{file.facilities}</SectionTitle>
            <ul className="flex flex-col gap-1">
              {facilities.map((facility) => (
                <li key={facility.name} className="flex flex-wrap items-center justify-between gap-x-3 rounded-lg bg-alabaster/70 px-2.5 py-1.5 text-[11px]">
                  <span className="font-semibold">{facility.name}</span>
                  {facility.until && (
                    <span className="text-muted">
                      {file.facilityUntil} {formatCalendarDate(facility.until)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
        {payments.length > 0 && (
          <section className="flex flex-col gap-1.5">
            <SectionTitle>{file.payments}</SectionTitle>
            <ul className="flex flex-col gap-1">
              {payments.map((payment, index) => (
                <li key={`${payment.title}-${index}`} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 rounded-lg bg-alabaster/70 px-2.5 py-1.5 text-[11px]">
                  <span className="font-semibold">{payment.title}</span>
                  <span className="text-muted">
                    {payment.amount !== null && `${file.currency} ${formatMoney(payment.amount)}`}
                    {payment.status && ` · ${payment.status}`}
                    {payment.date && ` · ${formatCalendarDate(payment.date)}`}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="flex flex-col gap-1.5">
          <SectionTitle>{file.visits}</SectionTitle>
          {visits.length === 0 ? (
            <p className="text-[11px] text-muted">{file.noVisits}</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {visits.map((visit, index) => (
                <li key={`${visit.checkIn}-${index}`} className="rounded-lg bg-alabaster/70 px-2.5 py-1.5 text-[11px]">
                  <span className="font-semibold">{formatGymDateTime(visit.checkIn)}</span>
                  <span className="text-muted">
                    {visit.checkOut ? ` · ${file.leftAt} ${formatGymClock(visit.checkOut)}` : ` · ${file.inGym}`}
                    {visit.zone && ` · ${visit.zone}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
        {lookupPath && (
          <Link to={lookupPath} onClick={onClose} className="inline-flex w-fit items-center gap-1 text-[11px] font-bold text-gold-deep hover:underline">
            {file.lookupLink}
            <span aria-hidden="true">&rarr;</span>
          </Link>
        )}
      </>
    );
  }

  // Render the dialog with the name of the member and the contact line.
  return (
    <Modal title={member.fullName} description={contact || undefined} size="lg" onClose={onClose}>
      {body}
    </Modal>
  );
}
