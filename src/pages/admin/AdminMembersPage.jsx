// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import StatusPill from '../../components/member-shared/StatusPill';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the members sections.
import MemberFilters from '../../components/admin-members/MemberFilters';
import MembersTable from '../../components/admin-members/MembersTable';
import BulkForm from '../../components/admin-members/BulkForm';
// Import hooks and texts.
import { useMemberDirectory } from '../../hooks/useMemberDirectory';
import { adminMembersText } from '../../data/admin/members';
import { t as tr } from '../../i18n/translate';

// Searchable and filterable directory of every member, with actions for single members and for a selection.
export default function AdminMembersPage() {
  // Read the texts of the header and the states.
  const { header, loadingLabel, errorMessage } = adminMembersText;
  const { addIcon: AddIcon } = header;
  // Get the state and actions of the directory.
  const directory = useMemberDirectory();
  const { stats, notice, bulkKind, bulkState } = directory;

  // Render the header, the toolbar, the result of the last action and the table.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Members")} noindex />
      <MemberPageHeader title={header.title} description={header.description} titleId="admin-members-title">
        <div className="flex flex-wrap items-center gap-2">
          {stats && <StatusPill tone="neutral" className="normal-case tracking-normal">{`${stats.total} ${header.totalSuffix}`}</StatusPill>}
          {stats && <StatusPill tone="success" className="normal-case tracking-normal">{`${stats.newThisMonth} ${header.newSuffix}`}</StatusPill>}
          <Button to={header.addTo} size="sm" icon={<AddIcon aria-hidden="true" className="size-4" />}>
            {header.addLabel}
          </Button>
        </div>
      </MemberPageHeader>
      <MemberFilters
        status={directory.status}
        onStatusChange={directory.changeStatus}
        counts={directory.counts}
        query={directory.query}
        onQueryChange={directory.changeQuery}
        selectedCount={directory.selectedIds.size}
        busy={bulkState.busy}
        onBulkAction={directory.chooseBulk}
      />
      <FormAlert status={notice.status} message={notice.message} />
      {notice.details.length > 0 && (
        <ul className="list-disc rounded-xl bg-red-50 py-2 pl-7 pr-3 text-[11px] text-red-700">
          {notice.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      )}
      {bulkKind && <BulkForm key={bulkKind} kind={bulkKind} selectedCount={directory.selectedIds.size} busy={bulkState.busy} error={bulkState.error} fieldErrors={bulkState.fieldErrors} onSubmit={directory.runBulk} onCancel={directory.closeBulk} />}
      <AsyncState loading={directory.loading} error={directory.error} onRetry={directory.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        <MembersTable directory={directory} />
      </AsyncState>
    </div>
  );
}
