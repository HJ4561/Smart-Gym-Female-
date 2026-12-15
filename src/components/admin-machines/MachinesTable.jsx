// Import shared pieces.
import Reveal from '../ui/Reveal';
import AsyncState from '../ui/AsyncState';
import PanelCard from '../member-shared/PanelCard';
import AdminTableHead from '../admin-shared/AdminTableHead';
import ConfirmStep from '../admin-shared/ConfirmStep';
import ListPagination from '../admin-shared/ListPagination';
import MachineRow from './MachineRow';
// Import texts.
import { adminMachinesText } from '../../data/admin/machines';

// Table of machines on tablets and desktops, cards on phones, with the questions and the pagination below.
export default function MachinesTable({ inventory }) {
  // Read the texts of the table and of the question steps.
  const { table, offlineStep, qrStep, listLoadingLabel, listErrorMessage } = adminMachinesText;
  const { visible, total, page, pageCount, setPage, rowBusy } = inventory;

  // Build the question of a machine when one is open.
  const confirmFor = (machine) => {
    if (inventory.offlineId === machine.id) {
      return <ConfirmStep question={offlineStep.question(machine)} confirmLabel={offlineStep.confirm} busy={inventory.offlineBusy} error={inventory.offlineError} onConfirm={() => inventory.confirmOffline(machine)} onCancel={inventory.cancelOffline} />;
    }
    if (inventory.qrId === machine.id) {
      return <ConfirmStep question={qrStep.question(machine)} confirmLabel={qrStep.confirm} busy={inventory.qrBusy} error={inventory.qrError} onConfirm={() => inventory.confirmQr(machine)} onCancel={inventory.cancelQr} />;
    }
    return null;
  };

  // Props shared by both layouts of a row.
  const rowProps = (machine) => ({
    machine,
    busy: rowBusy,
    onEdit: inventory.openEdit,
    onVideos: inventory.openVideos,
    onQrLabel: inventory.openQrLabel,
    onPrint: inventory.printOne,
    onNewQr: inventory.requestQr,
    onOffline: inventory.requestOffline,
    onOnline: inventory.bringOnline,
    onCopy: inventory.copyQr,
    confirmSlot: confirmFor(machine),
  });

  // Render the list and the pagination.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <AsyncState loading={inventory.listLoading} error={inventory.listError} onRetry={inventory.reloadList} loadingLabel={listLoadingLabel} errorMessage={listErrorMessage}>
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
                      {visible.map((machine) => (
                        <MachineRow key={machine.id} variant="row" {...rowProps(machine)} />
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Card layout for phones. */}
                <ul className="flex flex-col gap-1.5 md:hidden">
                  {visible.map((machine) => (
                    <MachineRow key={machine.id} variant="card" {...rowProps(machine)} />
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
