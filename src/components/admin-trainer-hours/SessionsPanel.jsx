// Import shared pieces.
import Reveal from '../ui/Reveal';
import AsyncState from '../ui/AsyncState';
import FormAlert from '../ui/FormAlert';
import PanelCard from '../member-shared/PanelCard';
import FilterToolbar from '../ui/FilterToolbar';
import AdminTableHead from '../admin-shared/AdminTableHead';
import ConfirmStep from '../admin-shared/ConfirmStep';
import ListPagination from '../admin-shared/ListPagination';
import SessionRow from './SessionRow';
import SessionChangeDrawer from './SessionChangeDrawer';
import SessionDateRange from './SessionDateRange';
// Import the hook and the texts.
import { useAdminTrainerSessions } from '../../hooks/useAdminTrainerSessions';
import { adminTrainerSessionsText } from '../../data/admin/trainerSessions';
import { chipOptions } from '../../utils/filterOptions';

// Content of the booked sessions tab: the scope chips, the trainer select, the day range, the notice, the sessions and the change drawer.
// The component is mounted when the tab opens for the first time, which is when the sessions load.
export default function SessionsPanel({ trainers, onChanged }) {
  // Read the texts of the tab.
  const { filters, filterName, trainerFilter, search, statusFilter, statuses, table, cancelStep, listLoadingLabel, listErrorMessage } = adminTrainerSessionsText;
  // Get the state and actions of the session list.
  const sessions = useAdminTrainerSessions({ onChanged });
  const { visible, total, page, pageCount, setPage, rowBusy } = sessions;
  // Options of the trainer select: all trainers first, then the trainers of the hours list.
  const options = [{ value: '', label: trainerFilter.allLabel }, ...trainers.map((item) => ({ value: String(item.id), label: item.name }))];

  // Options of the status select: all statuses first, then every status with its label.
  const statusOptions = [{ value: '', label: statusFilter.allLabel }, ...Object.entries(statuses).map(([value, item]) => ({ value, label: item.label }))];

  // Build the cancel question of a session when it is open; a paid session also tells about the refund.
  const confirmFor = (session) =>
    sessions.cancelId === session.id ? (
      <ConfirmStep
        question={session.amount > 0 ? `${cancelStep.question(session)} ${cancelStep.refund}` : cancelStep.question(session)}
        confirmLabel={cancelStep.confirm}
        cancelLabel={cancelStep.back}
        busy={sessions.cancelBusy}
        onConfirm={() => sessions.confirmCancel(session)}
        onCancel={sessions.dismissCancel}
      />
    ) : null;

  // Props shared by both layouts of a row.
  const rowProps = (session) => ({ session, busy: rowBusy, onComplete: sessions.complete, onNoShow: sessions.markNoShow, onChange: sessions.requestChange, onCancel: sessions.requestCancel, confirmSlot: confirmFor(session) });

  // Render the toolbar, the notice and the list.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <FilterToolbar
        search={{ value: sessions.query, onChange: sessions.setQuery, placeholder: search.placeholder, label: search.label }}
        filters={[
          { id: 'time', label: filterName, value: sessions.chip, onChange: sessions.setChip, options: chipOptions(filters) },
          { id: 'trainer', label: trainerFilter.name, value: sessions.trainer, onChange: sessions.setTrainer, options },
          { id: 'status', label: statusFilter.name, value: sessions.status, onChange: sessions.setStatus, options: statusOptions },
        ]}
        panelExtra={<SessionDateRange sessions={sessions} />}
        extraActiveCount={sessions.dateFilterCount}
        onResetExtra={sessions.clearDates}
      />
      <FormAlert status={sessions.notice.status} message={sessions.notice.message} />
      <Reveal from="up" distance={30} duration={0.6}>
        <PanelCard className="flex flex-col gap-3">
          <AsyncState loading={sessions.loading} error={sessions.error} onRetry={sessions.reload} loadingLabel={listLoadingLabel} errorMessage={listErrorMessage}>
            <div aria-live="polite">
              {total === 0 ? (
                <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">{table.emptyMessage}</p>
              ) : (
                <>
                  {/* Table layout for tablets and desktops. */}
                  <div className="hidden md:block">
                    <table className="w-full text-left">
                      <caption className="sr-only">{table.caption}</caption>
                      <AdminTableHead columns={table.columns} />
                      <tbody>
                        {visible.map((session) => (
                          <SessionRow key={session.id} variant="row" {...rowProps(session)} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {/* Card layout for phones. */}
                  <ul className="flex flex-col gap-1.5 md:hidden">
                    {visible.map((session) => (
                      <SessionRow key={session.id} variant="card" {...rowProps(session)} />
                    ))}
                  </ul>
                </>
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
        </PanelCard>
      </Reveal>
      {sessions.changeTarget && (
        <SessionChangeDrawer
          key={sessions.changeTarget.id}
          session={sessions.changeTarget}
          busy={sessions.changeBusy}
          error={sessions.changeError}
          fieldErrors={sessions.changeFieldErrors}
          onSave={sessions.saveChange}
          onClose={sessions.dismissChange}
        />
      )}
    </div>
  );
}
