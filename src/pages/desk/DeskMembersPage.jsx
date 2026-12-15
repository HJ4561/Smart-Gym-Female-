// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import StatusPill from '../../components/member-shared/StatusPill';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the members sections shared with the admin area.
import MemberFilters from '../../components/admin-members/MemberFilters';
import MembersTable from '../../components/admin-members/MembersTable';
// Import hooks, texts, module keys and route helpers.
import { useMemberDirectory } from '../../hooks/useMemberDirectory';
import { useDeskAccess } from '../../hooks/useDeskAccess';
import { adminMembersText } from '../../data/admin/members';
import { deskPagesText } from '../../data/desk/pages';
import { DESK_MODULES } from '../../constants/deskModules';
import { buildDeskGatePath } from '../../constants/routes';
import { t as tr } from '../../i18n/translate';

// Directory of members at the front desk: search, status chips and the member file, without selection, bulk actions or any action that changes a member.
export default function DeskMembersPage() {
  // Read the texts of the header and the states.
  const { loadingLabel, errorMessage, header: sharedHeader } = adminMembersText;
  const { members: header } = deskPagesText;
  const { has } = useDeskAccess();
  // The member file links to the entrance only when that module is ticked, and only for a member who has an identifier to look up.
  const canOpenEntrance = has(DESK_MODULES.GATE);
  const directory = useMemberDirectory({
    readOnly: true,
    lookupPathBuilder: ({ iqama = '', pass = '' } = {}) => (canOpenEntrance && (String(iqama).trim() || String(pass).trim()) ? buildDeskGatePath({ iqama, pass }) : ''),
  });
  const { stats } = directory;

  // Render the header, the toolbar and the table.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Members")} noindex />
      <MemberPageHeader title={header.title} description={header.description} titleId="desk-members-title">
        <div className="flex flex-wrap items-center gap-2">
          {stats && <StatusPill tone="neutral" className="normal-case tracking-normal">{`${stats.total} ${sharedHeader.totalSuffix}`}</StatusPill>}
          {stats && <StatusPill tone="success" className="normal-case tracking-normal">{`${stats.newThisMonth} ${sharedHeader.newSuffix}`}</StatusPill>}
        </div>
      </MemberPageHeader>
      <MemberFilters status={directory.status} onStatusChange={directory.changeStatus} counts={directory.counts} query={directory.query} onQueryChange={directory.changeQuery} selectedCount={0} busy={false} />
      <AsyncState loading={directory.loading} error={directory.error} onRetry={directory.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        <MembersTable directory={directory} />
      </AsyncState>
    </div>
  );
}
