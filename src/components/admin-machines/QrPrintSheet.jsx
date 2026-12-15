// Import the QR drawing and the texts.
import PassQr from '../member-profile/PassQr';
import { adminMachinesText } from '../../data/admin/machines';
import { buildMachineQrLink } from '../../utils/buildMachineQrLink';

// Sheet of QR labels that only exists on paper: it is hidden on screen and is the only content that prints.
export default function QrPrintSheet({ machines }) {
  // Read the texts of the labels.
  const { hint, qrLabel, brand } = adminMachinesText.label;

  // Nothing to print while no label is queued.
  if (machines.length === 0) return null;

  // Render one label per machine in a grid that keeps every label on a single page.
  return (
    <div className="hidden grid-cols-3 gap-4 print:grid">
      {machines.map((machine) => (
        <figure key={machine.id} className="flex break-inside-avoid flex-col items-center gap-1.5 rounded-xl border border-charcoal/30 p-3 text-center">
          <figcaption className="text-[10px] font-bold tracking-widest">{brand}</figcaption>
          <PassQr value={buildMachineQrLink(machine.qrCode)} label={`${qrLabel} ${machine.name}`} className="size-36" />
          <p className="text-sm font-extrabold leading-tight">{machine.name}</p>
          <p className="font-mono text-xs font-semibold">{machine.qrCode}</p>
          <p className="text-[9px] text-muted">{hint}</p>
        </figure>
      ))}
    </div>
  );
}
