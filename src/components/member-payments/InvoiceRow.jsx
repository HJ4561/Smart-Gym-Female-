// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
// Import texts and helpers.
import { paymentsText } from '../../data/member/payments';
import { formatPaymentDate } from '../../utils/buildPaymentsModel';
import { formatPrice } from '../../utils/formatPrice';
// Import the shared table styles.
import { tableRowTopClass } from '../../constants/tableStyles';

// Action that gives one invoice: a link that opens the official invoice in a new tab when there is one, otherwise a button that saves a text file.
function DownloadButton({ invoice, onDownload }) {
  // Read the labels and the icons of the action.
  const { downloadLabel, downloadIcon: Icon, downloadAriaLabel, viewLabel, viewIcon: ViewIcon, viewAriaLabel } = paymentsText.invoices;
  if (invoice.receiptUrl) {
    return (
      <a href={invoice.receiptUrl} target="_blank" rel="noopener noreferrer" aria-label={viewAriaLabel(invoice.number)} className="inline-flex items-center gap-1 text-[10px] font-bold text-gold-deep hover:underline">
        <ViewIcon aria-hidden="true" className="size-3.5" />
        {viewLabel}
      </a>
    );
  }
  return (
    <button type="button" onClick={() => onDownload(invoice)} aria-label={downloadAriaLabel(invoice.number)} className="inline-flex items-center gap-1 text-[10px] font-bold text-gold-deep hover:underline">
      <Icon aria-hidden="true" className="size-3.5" />
      {downloadLabel}
    </button>
  );
}

// One invoice, rendered as a table row on tablets and desktops and as a card on phones.
export default function InvoiceRow({ invoice, variant, onDownload }) {
  // Read the currency code.
  const { currency } = paymentsText;
  // Convert the issue moment into a readable calendar date.
  const issued = formatPaymentDate(invoice.issuedAt);

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-1 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-center justify-between gap-2">
          <p className="font-bold text-gold-dark">{invoice.number}</p>
          <StatusPill tone={invoice.tone}>{invoice.statusLabel}</StatusPill>
        </div>
        <p className="font-bold">{invoice.description}</p>
        <p className="text-muted">{issued}</p>
        <div className="flex items-center justify-between gap-2">
          <p className="font-bold">
            {currency} {formatPrice(invoice.total)}
          </p>
          <DownloadButton invoice={invoice} onDownload={onDownload} />
        </div>
      </li>
    );
  }

  // Render a table row for larger screens.
  return (
    <tr className={tableRowTopClass}>
      <td className="whitespace-nowrap py-1.5 pl-3 pr-2 font-bold text-gold-dark">{invoice.number}</td>
      <td className="px-2 py-1.5 font-bold">{invoice.description}</td>
      <td className="whitespace-nowrap px-2 py-1.5 font-bold">
        {currency} {formatPrice(invoice.total)}
      </td>
      <td className="px-2 py-1.5">
        <StatusPill tone={invoice.tone}>{invoice.statusLabel}</StatusPill>
      </td>
      <td className="whitespace-nowrap px-2 py-1.5 text-muted">{issued}</td>
      <td className="py-1.5 pl-2 pr-3">
        <DownloadButton invoice={invoice} onDownload={onDownload} />
      </td>
    </tr>
  );
}
