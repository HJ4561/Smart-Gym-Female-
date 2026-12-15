// Import shared pieces.
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import PassQr from '../member-profile/PassQr';
// Import texts and helpers.
import { adminMachinesText } from '../../data/admin/machines';
import { buildMachineQrLink } from '../../utils/buildMachineQrLink';

// Dialog that previews the QR label of one machine: the code with the SmartGym mark, the tag, the scan link and the print and download actions.
export default function MachineQrDialog({ machine, onClose, onPrint, onDownload, onIssueNew }) {
  // Read the texts and icons of the dialog.
  const { qrDialog: text } = adminMachinesText;
  const { printIcon: PrintIcon, downloadIcon: DownloadIcon } = text;
  // Address that the QR code carries.
  const link = buildMachineQrLink(machine.qrCode);

  // Render the code, the tag, the link and the actions.
  return (
    <Modal title={text.title} description={text.description(machine)} size="sm" onClose={onClose}>
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="relative rounded-xl bg-white p-2 shadow-card ring-1 ring-charcoal/10">
          <PassQr value={link} label={text.qrAlt(machine)} className="size-44 sm:size-48" />
          {/* The mark in the middle covers a small part of the code; the error correction of the code keeps it readable. */}
          <span aria-hidden="true" className="absolute left-1/2 top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-lg bg-gold text-xs font-extrabold text-charcoal ring-2 ring-white">
            {text.logo}
          </span>
        </div>
        <p className="font-mono text-sm font-extrabold">{machine.qrCode}</p>
        <p className="max-w-full break-all text-[10.5px] text-muted">
          <span className="font-semibold text-charcoal">{text.linkLabel}: </span>
          {link}
        </p>
        <div className="flex w-full flex-col gap-2 sm:flex-row">
          <Button type="button" size="sm" onClick={() => onPrint(machine)} icon={<PrintIcon aria-hidden="true" className="size-4" />} className="flex-1 uppercase tracking-wide">
            {text.print}
          </Button>
          <Button type="button" variant="soft" size="sm" onClick={() => onDownload(machine)} icon={<DownloadIcon aria-hidden="true" className="size-4" />} className="flex-1 uppercase tracking-wide">
            {text.download}
          </Button>
        </div>
        <button type="button" onClick={() => onIssueNew(machine)} className="text-[11px] font-semibold text-gold-dark underline underline-offset-2 transition-colors hover:text-charcoal">
          {text.lost}
        </button>
      </div>
    </Modal>
  );
}
