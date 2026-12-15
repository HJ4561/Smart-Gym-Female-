// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the site content sections.
import GroupList from '../../components/admin-site-content/GroupList';
import ContentToolbar from '../../components/admin-site-content/ContentToolbar';
import ContentList from '../../components/admin-site-content/ContentList';
// Import the hook and texts.
import { useSiteContent } from '../../hooks/useSiteContent';
import { adminSiteContentText } from '../../data/admin/siteContent';
import { t as tr } from '../../i18n/translate';

// Texts and images of the public website: choose a group, change a value and save it.
export default function AdminSiteContentPage() {
  // Read the texts of the header and the states.
  const { header, loadingLabel, errorMessage, emptyPages } = adminSiteContentText;
  const { previewIcon: PreviewIcon } = header;
  // Get the state and actions of the editor.
  const content = useSiteContent();
  const { pagesState } = content;

  // Render the header, then the group list next to the editor once the groups are loaded.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Site content")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-site-content-title">
        <Button href={`${window.location.origin}/`} variant="light" size="sm" icon={<PreviewIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
          {header.previewLabel}
        </Button>
      </MemberPageHeader>
      <AsyncState loading={pagesState.loading} error={pagesState.error} empty={content.groups.length === 0} onRetry={pagesState.retry} loadingLabel={loadingLabel} errorMessage={errorMessage} emptyMessage={emptyPages}>
        <FormAlert status={content.notice.status} message={content.notice.message} />
        <div className="grid gap-3 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <GroupList content={content} />
          <div className="flex min-w-0 flex-col gap-2.5">
            <ContentToolbar content={content} />
            <ContentList content={content} />
          </div>
        </div>
      </AsyncState>
    </div>
  );
}
