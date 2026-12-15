// Import shared pieces.
import { MdExpandMore } from 'react-icons/md';
import StatusPill from '../member-shared/StatusPill';
// Import texts and helpers.
import { adminZatcaText } from '../../data/admin/zatca';
import { formatMoney } from '../../utils/formatMoney';
import { formatSessionMoment } from '../../utils/formatSessionTime';
import { cn } from '../../utils/cn';

// One row of the invoice log: a card on phones and one line of a table from tablets upward, with the same markup.
// The children are the open detail, shown below the line while the row is open.
export default function ZatcaInvoiceRow({ document, open, onToggle, children }) {
  // Read the texts of the row.
  const { companyPill, testPill, attempts, amount, viewLabel, gridClass } = adminZatcaText.invoices;
  // A company invoice shows the name of the company instead of the name of the member.
  const customer = document.standard && document.buyer ? document.buyer : document.customerName;

  // Render the line and, below it, the last error and the open detail.
  return (
    <li className="flex flex-col gap-1.5 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px] leading-snug md:rounded-none md:border-t md:border-gold-soft/70 md:bg-transparent md:px-3 md:py-1.5 md:transition-colors md:hover:bg-cream/70">
      <div className={cn('grid gap-1 md:items-center md:gap-2', gridClass)}>
        <div className="min-w-0">
          <p className="break-all font-mono text-[10px] font-bold">{document.number}</p>
          <p className="text-[10px] text-muted">{attempts(document.attempts)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <StatusPill tone="neutral">{document.docTypeLabel}</StatusPill>
          {document.standard && <StatusPill tone="dark">{companyPill}</StatusPill>}
          {document.test && <StatusPill tone="warning">{testPill}</StatusPill>}
        </div>
        <p>{formatSessionMoment(document.issuedAt)}</p>
        <p className="min-w-0 break-words font-bold">{customer}</p>
        <p className="whitespace-nowrap">{document.vat === null ? '--' : formatMoney(document.vat)}</p>
        <p className="whitespace-nowrap font-bold">{document.total === null ? '--' : amount(formatMoney(document.total))}</p>
        <div>
          <StatusPill tone={document.tone}>{document.statusLabel}</StatusPill>
        </div>
        <button type="button" onClick={onToggle} aria-expanded={open} aria-label={`${viewLabel} ${document.number}`} title={viewLabel} className="grid size-6 place-items-center justify-self-end rounded-full text-sm transition-colors hover:bg-gold-soft">
          <MdExpandMore aria-hidden="true" className={cn('size-4 transition-transform', open && 'rotate-180')} />
        </button>
      </div>
      {document.lastError && <p className="break-words text-[10px] font-medium text-red-600">{document.lastError}</p>}
      {open && children}
    </li>
  );
}
