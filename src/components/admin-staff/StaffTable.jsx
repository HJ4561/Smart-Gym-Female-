// Import shared pieces.
import Reveal from '../ui/Reveal';
import AsyncState from '../ui/AsyncState';
import PanelCard from '../member-shared/PanelCard';
import AdminTableHead from '../admin-shared/AdminTableHead';
import ConfirmStep from '../admin-shared/ConfirmStep';
import ListPagination from '../admin-shared/ListPagination';
import StaffRow from './StaffRow';
// Import texts.
import { adminStaffText } from '../../data/admin/staff';

// Table of staff on tablets and desktops, cards on phones, with the questions and the pagination below.
export default function StaffTable({ roster }) {
  // Read the texts of the table and of the question steps.
  const { table, suspendStep, signInStep, resetTwoFactorStep, deleteStep, listLoadingLabel, listErrorMessage } = adminStaffText;
  const { visible, total, page, pageCount, setPage, rowBusy } = roster;

  // Build the question of a member when one is open.
  const confirmFor = (member) => {
    if (roster.suspendId === member.id) {
      return <ConfirmStep question={suspendStep.question(member)} confirmLabel={suspendStep.confirm} busy={roster.suspendBusy} error={roster.suspendError} onConfirm={() => roster.confirmSuspend(member)} onCancel={roster.cancelSuspend} />;
    }
    if (roster.signInId === member.id) {
      return <ConfirmStep question={signInStep.question(member)} confirmLabel={signInStep.confirm} busy={roster.signInBusy} error={roster.signInError} onConfirm={() => roster.confirmSignIn(member)} onCancel={roster.cancelSignIn} />;
    }
    if (roster.resetTwoFactorId === member.id) {
      return <ConfirmStep question={resetTwoFactorStep.question(member)} confirmLabel={resetTwoFactorStep.confirm} busy={roster.resetTwoFactorBusy} error={roster.resetTwoFactorError} onConfirm={() => roster.confirmResetTwoFactor(member)} onCancel={roster.cancelResetTwoFactor} />;
    }
    if (roster.deleteId === member.id) {
      return <ConfirmStep question={deleteStep.question(member)} confirmLabel={deleteStep.confirm} busy={roster.deleteBusy} error={roster.deleteError} onConfirm={() => roster.confirmDelete(member)} onCancel={roster.cancelDelete} />;
    }
    return null;
  };

  // Handlers of the row buttons.
  const handlers = { onEdit: roster.openEdit, onStartLeave: roster.startLeave, onEndLeave: roster.endLeave, onSuspend: roster.requestSuspend, onReinstate: roster.reinstate, onSignIn: roster.requestSignIn, onResetTwoFactor: roster.requestResetTwoFactor, onDelete: roster.requestDelete };
  // Props shared by both layouts of a row.
  const rowProps = (member) => ({ member, self: roster.isSelf(member), busy: rowBusy, canSendSignIn: roster.canSendSignIn(member), handlers, confirmSlot: confirmFor(member) });

  // Render the list and the pagination.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <AsyncState loading={roster.listLoading} error={roster.listError} onRetry={roster.reloadList} loadingLabel={listLoadingLabel} errorMessage={listErrorMessage}>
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
                      {visible.map((member) => (
                        <StaffRow key={member.id} variant="row" {...rowProps(member)} />
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Card layout for phones. */}
                <ul className="flex flex-col gap-1.5 md:hidden">
                  {visible.map((member) => (
                    <StaffRow key={member.id} variant="card" {...rowProps(member)} />
                  ))}
                </ul>
              </>
            )}
          </div>
          <ListPagination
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
  );
}
