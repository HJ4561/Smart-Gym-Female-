// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the registrations sections.
import RegistrationStats from '../../components/admin-registrations/RegistrationStats';
import RegistrationFilters from '../../components/admin-registrations/RegistrationFilters';
import RegistrationsTable from '../../components/admin-registrations/RegistrationsTable';
// Import hooks and texts.
import { useRegistrationQueue } from '../../hooks/useRegistrationQueue';
import { adminRegistrationsText } from '../../data/admin/registrations';
import { t as tr } from '../../i18n/translate';

// Signups of the public website: statistics, the review queue with approve, reject and bulk approve actions.
export default function AdminRegistrationsPage() {
  // Read the texts of the header, the states and the note.
  const { header, loadingLabel, errorMessage, note } = adminRegistrationsText;
  const { icon: NoteIcon } = note;
  // Get the state and actions of the queue.
  const queue = useRegistrationQueue();

  // Render the header, the statistics, the toolbar, the result of the last action and the table.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Registrations")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-registrations-title" />
      <RegistrationStats stats={queue.stats} />
      <RegistrationFilters queue={queue} />
      <FormAlert status={queue.notice.status} message={queue.notice.message} />
      {queue.notice.details.length > 0 && (
        <ul className="list-disc rounded-xl bg-red-50 py-2 pl-7 pr-3 text-[11px] text-red-700">
          {queue.notice.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      )}
      <AsyncState loading={queue.loading} error={queue.error} onRetry={queue.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        <RegistrationsTable queue={queue} />
      </AsyncState>
      <p className="flex items-start gap-1.5 text-[11px] text-muted">
        <NoteIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold-dark" />
        {note.text}
      </p>
    </div>
  );
}
