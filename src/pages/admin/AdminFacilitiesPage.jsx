// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the facilities sections and the form shared with the website lists.
import FacilityStats from '../../components/admin-facilities/FacilityStats';
import FacilityToolbar from '../../components/admin-facilities/FacilityToolbar';
import FacilityCard from '../../components/admin-facilities/FacilityCard';
import ListItemForm from '../../components/admin-website-lists/ListItemForm';
// Import the hook and the texts.
import { useFacilityBoard } from '../../hooks/useFacilityBoard';
import { adminFacilitiesText } from '../../data/admin/facilities';
import { t as tr } from '../../i18n/translate';

// Facilities of the public directory: add-on prices, capacities, live status and the website and booking switches, plus the details and photo of every facility.
export default function AdminFacilitiesPage() {
  // Read the texts of the header and the states.
  const { header, loadingLabel, errorMessage, emptyMessage, noMatchMessage, editorTitles } = adminFacilitiesText;
  const { addIcon: AddIcon } = header;
  // Get the state and actions of the board.
  const board = useFacilityBoard();
  const { editor } = board;

  // Render the header with the add button, then the statistics, the toolbar and the cards once the board is loaded.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Facilities")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-facilities-title">
        <Button type="button" size="sm" disabled={board.openingId !== null} onClick={board.openAdd} icon={<AddIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
          {header.addLabel}
        </Button>
      </MemberPageHeader>
      {board.summary && <FacilityStats summary={board.summary} />}
      <FormAlert status={board.notice.status} message={board.notice.message} />
      {board.ready && (board.facilities.length > 0 || board.filtered) && <FacilityToolbar board={board} />}
      <AsyncState loading={board.loading} error={board.error} onRetry={board.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {board.facilities.length === 0 && !board.filtered ? (
          <p className="rounded-2xl bg-white p-6 text-center text-xs text-muted shadow-card">{emptyMessage}</p>
        ) : board.visible.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-center text-xs text-muted shadow-card">{noMatchMessage}</p>
        ) : (
          <div className="grid gap-2.5 sm:gap-3 xl:grid-cols-2">
            {board.visible.map((facility, index) => (
              <FacilityCard key={facility.id} facility={facility} index={index} saving={board.savingId === facility.id} opening={board.openingId === facility.id} refusal={board.refusalFor(facility.id)} onSave={board.save} onEdit={board.openEdit} />
            ))}
          </div>
        )}
      </AsyncState>
      {editor.form && board.schema && (
        <ListItemForm
          key={editor.form.key}
          schema={board.schema}
          mode={editor.form.mode}
          item={editor.form.item}
          titles={editorTitles}
          busy={editor.busy}
          error={editor.error}
          fieldErrors={editor.fieldErrors}
          photoError={editor.photoError}
          onSubmit={editor.submitForm}
          onCancel={editor.closeForm}
          onResetPhoto={editor.resetPhoto}
        />
      )}
    </div>
  );
}
