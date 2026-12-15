// Import shared pieces.
import Reveal from '../ui/Reveal';
import AsyncState from '../ui/AsyncState';
import ConfirmStep from '../admin-shared/ConfirmStep';
import ListPagination from '../admin-shared/ListPagination';
import TrainerCard from './TrainerCard';
// Import texts.
import { adminTrainersText } from '../../data/admin/trainers';

// Grid of trainer cards with the hide question inside the card and the pagination below.
export default function TrainersGrid({ directory }) {
  // Read the texts of the grid and of the hide step.
  const { table, hideStep, listLoadingLabel, listErrorMessage } = adminTrainersText;
  const { visible, total, page, pageCount, setPage, rowBusy } = directory;

  // Build the hide question of a trainer when it is open.
  const confirmFor = (trainer) =>
    directory.hideId === trainer.id ? <ConfirmStep question={hideStep.question(trainer)} confirmLabel={hideStep.confirm} busy={directory.hideBusy} onConfirm={() => directory.confirmHide(trainer)} onCancel={directory.cancelHide} /> : null;

  // Render the cards and the pagination.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <div className="flex flex-col gap-3">
        <AsyncState loading={directory.listLoading} error={directory.listError} onRetry={directory.reloadList} loadingLabel={listLoadingLabel} errorMessage={listErrorMessage}>
          <div aria-live="polite">
            {total === 0 ? (
              <p className="rounded-2xl bg-white p-6 text-center text-[10.5px] text-muted shadow-card sm:text-xs">{table.emptyMessage}</p>
            ) : (
              <ul aria-label={table.caption} className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {visible.map((trainer) => (
                  <TrainerCard key={trainer.id} trainer={trainer} busy={rowBusy} onEdit={directory.openEdit} onToggleVerified={directory.toggleVerified} onPortal={directory.openPortal} onShow={directory.showTrainer} onHide={directory.requestHide} confirmSlot={confirmFor(trainer)} />
                ))}
              </ul>
            )}
          </div>
          <ListPagination
            variant="compact"
            label={table.paginationLabel}
            page={page}
            pageCount={pageCount}
            onPageChange={setPage}
            summary={
              <>
                {table.summaryShowing} <span className="font-bold text-charcoal">{visible.length}</span> {table.summaryOf} <span className="font-bold text-charcoal">{total}</span> {table.summarySuffix}
              </>
            }
          />
        </AsyncState>
      </div>
    </Reveal>
  );
}
