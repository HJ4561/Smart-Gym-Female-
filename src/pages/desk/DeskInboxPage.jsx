// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the inbox sections shared with the admin area.
import InboxStats from '../../components/admin-inbox/InboxStats';
import InboxToolbar from '../../components/admin-inbox/InboxToolbar';
import MessageList from '../../components/admin-inbox/MessageList';
import MessageDetail from '../../components/admin-inbox/MessageDetail';
// Import the hook and the texts.
import { useWebsiteInbox } from '../../hooks/useWebsiteInbox';
import { adminInboxText } from '../../data/admin/inbox';
import { deskPagesText } from '../../data/desk/pages';
import { t as tr } from '../../i18n/translate';

// Website messages at the front desk: read, reply and archive every message; deleting is left to the admin.
export default function DeskInboxPage() {
  // Read the texts of the header and the states.
  const { loadingLabel, errorMessage, header: sharedHeader } = adminInboxText;
  const { inbox: header } = deskPagesText;
  const { refreshIcon: RefreshIcon, refreshLabel } = sharedHeader;
  // Get the state and actions of the inbox without the delete action.
  const inbox = useWebsiteInbox({ canDelete: false });

  // Render the header, then the statistics, the toolbar and the list next to the detail.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Website messages")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="desk-inbox-title" className="print:hidden">
        <Button type="button" variant="light" size="sm" onClick={inbox.refresh} icon={<RefreshIcon aria-hidden="true" className="size-4" />}>
          {refreshLabel}
        </Button>
      </MemberPageHeader>
      {inbox.ready && <InboxStats summary={inbox.summary} />}
      <InboxToolbar inbox={inbox} />
      <FormAlert status={inbox.notice.status} message={inbox.notice.message} />
      <AsyncState loading={inbox.loading} error={inbox.error} onRetry={inbox.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
          <MessageList inbox={inbox} />
          <MessageDetail inbox={inbox} />
        </div>
      </AsyncState>
    </div>
  );
}
