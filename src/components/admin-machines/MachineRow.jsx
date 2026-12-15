// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import RowActionsMenu from '../admin-shared/RowActionsMenu';
// Import texts.
import { adminMachinesText } from '../../data/admin/machines';
// Import the shared table styles.
import { tableRowClass } from '../../constants/tableStyles';


// Plain square tile with one icon for every machine.
function MachineThumb() {
  // Read the icon of the tile.
  const { machineIcon: Icon } = adminMachinesText.table;
  return (
    <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-gold-soft/60 text-base text-gold-dark">
      <Icon />
    </span>
  );
}

// Name of the machine with the muscle and the equipment type under it.
function MachineName({ machine }) {
  const detail = [machine.muscleLabel, machine.equipmentType].filter(Boolean).join(', ');
  return (
    <div className="min-w-0">
      <p className="text-[10.5px] font-bold leading-tight">{machine.name}</p>
      {detail && <p className="text-[10px] text-muted">{detail}</p>}
    </div>
  );
}

// QR code of a machine with a button that opens its label and a copy button, or a quiet note while none exists.
function QrCell({ machine, onCopy, onQrLabel }) {
  // Read the texts and icons of the cell.
  const { qrIcon: QrIcon, copyLabel, copyIcon: CopyIcon, missingQr, openQrLabel } = adminMachinesText.table;
  if (!machine.qrCode) return <span className="text-[10.5px] italic text-muted">{missingQr}</span>;
  return (
    <span className="inline-flex items-center gap-1.5">
      <button type="button" onClick={() => onQrLabel(machine)} aria-label={`${openQrLabel} ${machine.name}`} title={openQrLabel} className="grid size-6 shrink-0 place-items-center rounded-md bg-alabaster text-sm text-gold-dark transition-colors hover:bg-gold-soft">
        <QrIcon aria-hidden="true" />
      </button>
      <span className="font-mono text-[10px] font-semibold">{machine.qrCode}</span>
      <button type="button" onClick={() => onCopy(machine)} aria-label={`${copyLabel} ${machine.name}`} title={copyLabel} className="grid size-6 shrink-0 place-items-center rounded-full text-xs text-muted transition-colors hover:bg-gold-soft hover:text-charcoal">
        <CopyIcon aria-hidden="true" />
      </button>
    </span>
  );
}

// Sets logged on a machine: the last 30 days on top and the all-time figure under it.
function UsageCell({ machine }) {
  // Read the texts of the figures.
  const { usageMonth, usageTotal } = adminMachinesText.table;
  return (
    <div className="leading-tight">
      <p className="text-[10.5px] font-bold">{usageMonth(machine.entriesLast30Days)}</p>
      <p className="text-[10px] text-muted">{usageTotal(machine.totalEntries)}</p>
    </div>
  );
}

// Three-dot menu with the edit, videos, QR label, print, new QR and offline or online actions of a machine.
function MachineActions({ machine, busy, onEdit, onVideos, onQrLabel, onPrint, onNewQr, onOffline, onOnline }) {
  // Read the labels and icons of the actions.
  const { editLabel, editIcon, videosLabel, videosIcon, qrLabelLabel, qrLabelIcon, printLabel, printIcon, newQrLabel, newQrIcon, offlineLabel, offlineIcon, onlineLabel, onlineIcon } = adminMachinesText.table;
  const items = [
    { key: 'edit', ariaLabel: `${editLabel} ${machine.name}`, label: editLabel, icon: editIcon, disabled: busy, onSelect: () => onEdit(machine) },
    { key: 'videos', ariaLabel: `${videosLabel}: ${machine.name}`, label: videosLabel, icon: videosIcon, onSelect: () => onVideos(machine) },
    machine.qrCode && { key: 'qr-label', ariaLabel: `${qrLabelLabel}: ${machine.name}`, label: qrLabelLabel, icon: qrLabelIcon, onSelect: () => onQrLabel(machine) },
    machine.qrCode && { key: 'print', ariaLabel: `${printLabel}: ${machine.name}`, label: printLabel, icon: printIcon, onSelect: () => onPrint(machine) },
    { key: 'new-qr', ariaLabel: `${newQrLabel}: ${machine.name}`, label: newQrLabel, icon: newQrIcon, disabled: busy, onSelect: () => onNewQr(machine) },
    machine.active
      ? { key: 'offline', ariaLabel: `${offlineLabel}: ${machine.name}`, label: offlineLabel, icon: offlineIcon, disabled: busy, onSelect: () => onOffline(machine) }
      : { key: 'online', ariaLabel: `${onlineLabel}: ${machine.name}`, label: onlineLabel, icon: onlineIcon, disabled: busy, onSelect: () => onOnline(machine) },
  ];
  return (
    <div className="flex justify-end">
      <RowActionsMenu name={machine.name} items={items} />
    </div>
  );
}

// One machine, rendered as a table row on tablets and desktops and as a card on phones; "confirmSlot" holds the open question.
export default function MachineRow({ machine, variant, busy, onEdit, onVideos, onQrLabel, onPrint, onNewQr, onOffline, onOnline, onCopy, confirmSlot }) {
  // Read the definitions of the statuses and the number of table columns.
  const { statuses, table } = adminMachinesText;
  // A machine that is offline is shown as such even without a QR code.
  const status = !machine.active ? statuses.offline : machine.qrCode ? statuses.active : statuses.noqr;
  const actions = <MachineActions machine={machine} busy={busy} onEdit={onEdit} onVideos={onVideos} onQrLabel={onQrLabel} onPrint={onPrint} onNewQr={onNewQr} onOffline={onOffline} onOnline={onOnline} />;

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-start gap-2.5">
          <MachineThumb />
          <div className="min-w-0 flex-1">
            <MachineName machine={machine} />
          </div>
          <StatusPill tone={status.tone}>{status.label}</StatusPill>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <QrCell machine={machine} onCopy={onCopy} onQrLabel={onQrLabel} />
          {machine.categoryLabel && (
            <StatusPill tone="neutral" className="normal-case tracking-normal">
              {machine.categoryLabel}
            </StatusPill>
          )}
        </div>
        <UsageCell machine={machine} />
        {actions}
        {confirmSlot}
      </li>
    );
  }

  // Render a table row for larger screens, followed by a row for the open question.
  return (
    <>
      <tr className={tableRowClass}>
        <td className="py-1.5 pl-3 pr-2">
          <div className="flex items-center gap-2.5">
            <MachineThumb />
            <MachineName machine={machine} />
          </div>
        </td>
        <td className="px-2 py-1.5">
          {machine.categoryLabel && (
            <StatusPill tone="neutral" className="normal-case tracking-normal">
              {machine.categoryLabel}
            </StatusPill>
          )}
        </td>
        <td className="px-2 py-1.5">
          <QrCell machine={machine} onCopy={onCopy} onQrLabel={onQrLabel} />
        </td>
        <td className="px-2 py-1.5">
          <UsageCell machine={machine} />
        </td>
        <td className="px-2 py-1.5">
          <StatusPill tone={status.tone}>{status.label}</StatusPill>
        </td>
        <td className="py-1.5 pl-2 pr-3">{actions}</td>
      </tr>
      {confirmSlot && (
        <tr>
          <td colSpan={table.columns.length} className="px-3 pb-2">
            {confirmSlot}
          </td>
        </tr>
      )}
    </>
  );
}
