// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the lists sections.
import ListToolbar from '../../components/admin-website-lists/ListToolbar';
import ListItemForm from '../../components/admin-website-lists/ListItemForm';
import WebsiteListTable from '../../components/admin-website-lists/WebsiteListTable';
import PreviewBanner from '../../components/admin-website-lists/PreviewBanner';
// Import the hook and texts.
import { useWebsiteLists } from '../../hooks/useWebsiteLists';
import { adminWebsiteListsText } from '../../data/admin/websiteLists';
import { t as tr } from '../../i18n/translate';

// Editable lists of the public website, such as facilities and articles: add, edit, order, visibility and removal of every item.
export default function AdminWebsiteListsPage() {
  // Read the texts and the icon of the page.
  const { header, addLabel, addIcon: AddIcon, loadingLabel, errorMessage, emptyCollections } = adminWebsiteListsText;
  // Get the state and actions of the lists.
  const lists = useWebsiteLists();
  const { collectionsState } = lists;

  // Render the header with the add button, then the toolbar, the form, the list and the banner once the collections are loaded.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Website lists")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-website-lists-title">
        {lists.hasCollections && (
          <Button type="button" size="sm" onClick={lists.openAdd} icon={<AddIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
            {addLabel}
          </Button>
        )}
      </MemberPageHeader>
      <AsyncState loading={collectionsState.loading} error={collectionsState.error} empty={!lists.hasCollections} onRetry={collectionsState.retry} loadingLabel={loadingLabel} errorMessage={errorMessage} emptyMessage={emptyCollections}>
        {lists.schema && (
          <>
            <ListToolbar lists={lists} />
            <FormAlert status={lists.notice.status} message={lists.notice.message} />
            {lists.form && <ListItemForm key={`${lists.tabId}-${lists.form.key}`} schema={lists.schema} mode={lists.form.mode} item={lists.form.item} busy={lists.formBusy} error={lists.formError} fieldErrors={lists.formFieldErrors} photoError={lists.photoError} onSubmit={lists.submitForm} onCancel={lists.closeForm} onResetPhoto={lists.resetPhoto} />}
            <WebsiteListTable lists={lists} />
            <PreviewBanner page={lists.schema.page} />
          </>
        )}
      </AsyncState>
    </div>
  );
}
