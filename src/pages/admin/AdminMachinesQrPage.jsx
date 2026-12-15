// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the machines sections.
import MachineStats from '../../components/admin-machines/MachineStats';
import MachineFilters from '../../components/admin-machines/MachineFilters';
import MachinesTable from '../../components/admin-machines/MachinesTable';
import MachineForm from '../../components/admin-machines/MachineForm';
import MachineVideosDialog from '../../components/admin-machines/MachineVideosDialog';
import MachineQrDialog from '../../components/admin-machines/MachineQrDialog';
import QrPrintSheet from '../../components/admin-machines/QrPrintSheet';
// Import the hook and the texts.
import { useMachineInventory } from '../../hooks/useMachineInventory';
import { adminMachinesText } from '../../data/admin/machines';
import { t as tr } from '../../i18n/translate';

// Register of the gym machines: statistics, search and filters, the machine form, QR tag management and printable QR labels.
export default function AdminMachinesQrPage() {
  // Read the texts and icons of the header and the states.
  const { header, loadingLabel, errorMessage } = adminMachinesText;
  const { batchPrintIcon: PrintIcon, addIcon: AddIcon } = header;
  // Get the state and actions of the register.
  const inventory = useMachineInventory();

  // Render everything that shows on screen inside one block that is hidden on paper, followed by the labels that print.
  return (
    <>
      <div className="flex flex-col gap-2.5 sm:gap-3 print:hidden">
        <Seo title={tr("Machines & QR")} noindex />
        <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-machines-title">
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="light" size="sm" onClick={inventory.printAll} icon={<PrintIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
              {header.batchPrintLabel}
            </Button>
            <Button type="button" size="sm" onClick={inventory.openAdd} icon={<AddIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
              {header.addLabel}
            </Button>
          </div>
        </MemberPageHeader>
        <AsyncState loading={inventory.statsLoading} error={inventory.statsError} onRetry={inventory.reloadStats} loadingLabel={loadingLabel} errorMessage={errorMessage}>
          {inventory.stats && <MachineStats stats={inventory.stats} />}
        </AsyncState>
        <MachineFilters inventory={inventory} />
        <FormAlert status={inventory.notice.status} message={inventory.notice.message} />
        {inventory.form && (
          <MachineForm
            key={`${inventory.form.mode}-${inventory.form.machine?.id ?? 'new'}`}
            mode={inventory.form.mode}
            machine={inventory.form.machine}
            categories={inventory.categories}
            muscles={inventory.muscles}
            busy={inventory.formBusy}
            error={inventory.formError}
            fieldErrors={inventory.formFieldErrors}
            deleteBusy={inventory.deleteBusy}
            deleteError={inventory.deleteError}
            onSubmit={inventory.saveMachine}
            onCancel={inventory.closeForm}
            onDelete={inventory.deleteMachine}
            onTakeOffline={inventory.requestOffline}
            onManageVideos={inventory.openVideos}
          />
        )}
        {inventory.qrFor && <MachineQrDialog key={inventory.qrFor.id} machine={inventory.qrFor} onClose={inventory.closeQrLabel} onPrint={inventory.printOne} onDownload={inventory.downloadQr} onIssueNew={inventory.requestQrFromDialog} />}
        {inventory.videosFor && <MachineVideosDialog key={inventory.videosFor.id} machine={inventory.videosFor} onClose={inventory.closeVideos} />}
        <MachinesTable inventory={inventory} />
      </div>
      <QrPrintSheet machines={inventory.printQueue} />
    </>
  );
}
