// Import shared pieces.
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
// Import texts and helpers.
import { adminZatcaText } from '../../data/admin/zatca';
import { formatMoney } from '../../utils/formatMoney';

// Statuses in which a document can be sent again, and the statuses in which an invoice can get a debit note.
const SENDABLE = ['pending', 'late', 'rejected'];
const DEBITABLE = ['reported', 'cleared'];

// Show an amount as "SAR 12.00", or a dash when it is missing.
const money = (value) => (typeof value === 'number' ? adminZatcaText.invoices.amount(formatMoney(value)) : '--');

// List of messages of ZATCA, shown exactly as received.
function MessageList({ title, items, tone }) {
  if (items.length === 0) return null;
  return (
    <div className={tone === 'error' ? 'rounded-xl bg-red-50 p-2.5 text-red-700' : 'rounded-xl bg-amber-50 p-2.5 text-amber-900'}>
      <p className="mb-1 text-[9px] font-bold uppercase tracking-wider">{title}</p>
      <ul className="flex flex-col gap-0.5">
        {items.map((item, index) => (
          <li key={`${index}-${item}`} className="break-words">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Panel below an open row: the lines, the totals, the messages of ZATCA, the linked notes and the buttons.
// "state" is the result of the detail request ({ data, loading, error }); "actions" is the result of useZatcaDocumentActions.
export default function ZatcaInvoiceDetail({ document, state, canEdit, actions, onRetry, onDownload }) {
  // Read the texts and the icons of the panel.
  const { detail, buttons } = adminZatcaText.invoices;
  const { receiptIcon: ReceiptIcon, downloadIcon: DownloadIcon } = buttons;
  // A detail that belongs to another row (for a moment after a new row was opened) counts as not loaded yet.
  const data = state.data && state.data.id === document.id ? state.data : null;
  const loading = state.loading || (!data && !state.error);

  // Render the heading, then the state of the detail.
  return (
    <div className="flex flex-col gap-2.5 rounded-xl bg-alabaster/70 p-3 text-[11px]">
      <h3 className="text-xs font-extrabold">
        {detail.title} · <span className="font-mono text-[10px]">{document.number}</span>
      </h3>

      {loading && (
        <p className="flex items-center gap-2 text-muted">
          <Spinner className="size-4 text-gold" />
          {detail.loadingLabel}
        </p>
      )}

      {!loading && state.error && (
        <div role="alert" className="flex flex-wrap items-center gap-2">
          <p className="text-muted">{detail.errorMessage}</p>
          <Button type="button" variant="soft" size="xs" onClick={onRetry}>
            {detail.retryLabel}
          </Button>
        </div>
      )}

      {!loading && !state.error && data && (
        <>
          {data.lines.length > 0 && (
            <div>
              <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-gold-dark">{detail.lines}</p>
              <ul className="flex flex-col gap-1">
                {data.lines.map((line, index) => (
                  <li key={`${index}-${line.name}`} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 rounded-lg bg-white/70 px-2 py-1 sm:grid-cols-[1fr_auto_auto_auto]">
                    <span className="min-w-0 break-words font-semibold">{line.name}</span>
                    <span>
                      {detail.lineColumns.qty} {line.qty ?? '--'}
                    </span>
                    <span>
                      {detail.lineColumns.net} {money(line.net)}
                    </span>
                    <span>
                      {detail.lineColumns.vat} {money(line.vat)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
            <div>
              <dt className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{detail.net}</dt>
              <dd>{money(data.net)}</dd>
            </div>
            <div>
              <dt className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{detail.vat(data.vatRate ?? '--')}</dt>
              <dd>{money(data.vat)}</dd>
            </div>
            {data.rounding !== 0 && (
              <div>
                <dt className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{detail.rounding}</dt>
                <dd>{money(data.rounding)}</dd>
              </div>
            )}
            <div>
              <dt className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{detail.total}</dt>
              <dd className="font-extrabold">{money(data.total)}</dd>
            </div>
            {data.paymentLabel && (
              <div>
                <dt className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{detail.payment}</dt>
                <dd>{data.paymentLabel}</dd>
              </div>
            )}
            {data.transactionId && (
              <div>
                <dt className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{detail.transaction}</dt>
                <dd className="break-all font-mono text-[10px]">{data.transactionId}</dd>
              </div>
            )}
            {data.original && (
              <div>
                <dt className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{detail.original}</dt>
                <dd className="font-mono text-[10px]">{data.original}</dd>
              </div>
            )}
            {data.reason && (
              <div className="sm:col-span-2">
                <dt className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{detail.reason}</dt>
                <dd className="break-words">{data.reason}</dd>
              </div>
            )}
          </dl>

          <MessageList title={detail.warnings} items={data.warnings} tone="warning" />
          <MessageList title={detail.errors} items={data.errors} tone="error" />

          {(data.creditNotes.length > 0 || data.notes.length > 0) && (
            <div>
              <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-gold-dark">{detail.notes}</p>
              <ul className="flex flex-col gap-0.5">
                {[...data.creditNotes, ...data.notes].map((note) => (
                  <li key={note.number}>
                    <span className="font-mono text-[10px]">{note.number}</span> · {money(note.total)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {data.printUrl && (
              <Button href={data.printUrl} target="_blank" rel="noopener noreferrer" variant="dark" size="xs" icon={<ReceiptIcon aria-hidden="true" className="size-3.5" />}>
                {buttons.receipt}
              </Button>
            )}
            <Button type="button" variant="light" size="xs" onClick={() => onDownload(document)} icon={<DownloadIcon aria-hidden="true" className="size-3.5" />}>
              {buttons.xml}
            </Button>
            {data.hasClearedCopy && (
              <Button type="button" variant="light" size="xs" onClick={() => onDownload(document, { cleared: true })} icon={<DownloadIcon aria-hidden="true" className="size-3.5" />}>
                {buttons.clearedCopy}
              </Button>
            )}
            {canEdit && SENDABLE.includes(data.status) && (
              <Button type="button" size="xs" disabled={actions.sending} onClick={() => actions.sendNow(data)}>
                {actions.sending ? adminZatcaText.workingLabel : buttons.send}
              </Button>
            )}
            {canEdit && data.docType === 'invoice' && DEBITABLE.includes(data.status) && (
              <Button type="button" variant="soft" size="xs" onClick={() => actions.openDebit(data)}>
                {buttons.debit}
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
