// Import shared pieces.
import Button from '../ui/Button';
import Drawer from '../ui/Drawer';
import FormAlert from '../ui/FormAlert';
import Spinner from '../ui/Spinner';
import StatusPill from '../member-shared/StatusPill';
// Import texts and helpers.
import { adminFinanceText } from '../../data/admin/finance';
import { formatMoney } from '../../utils/formatMoney';
import { formatGymDateTime } from '../../utils/formatSessionTime';
import { cn } from '../../utils/cn';

// Small grey heading of a block of the drawer.
function BlockTitle({ children }) {
  return <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-gold-dark">{children}</p>;
}

// One line of the totals; "strong" makes the total stand out.
function TotalLine({ label, value, strong = false }) {
  return (
    <div className={cn('flex flex-wrap items-baseline justify-between gap-2', strong && 'border-t border-gold/25 pt-1.5 text-sm')}>
      <dt className={strong ? 'font-extrabold' : 'text-muted'}>{label}</dt>
      <dd className={strong ? 'font-extrabold' : 'font-semibold'}>{value}</dd>
    </div>
  );
}

// Side drawer with one transaction: the status and amount, the customer, the line item, the totals, the payment method and the invoice.
// The facts of the ledger row are shown at once; the totals and the invoice come from the detail request, which is loaded in the background.
// A failed request keeps the row facts on screen and offers a retry.
export default function TransactionDetailDrawer({ transaction, state, currency, sending, notice, onClose, onRetry, onSendReceipt }) {
  // Read the texts and the icons of the drawer.
  const { title, closeLabel, loadingLabel, partialMessage, retryLabel, settledNote, sections, columns, taxWithRate, typePrefix, memberIdPrefix, unknown, printLabel, printIcon: PrintIcon, receiptLabel, receiptBusyLabel, receiptIcon: ReceiptIcon, statusIcon: StatusIcon } = adminFinanceText.detail;
  // The detail that was loaded, or null while it loads or after it failed.
  const data = state?.status === 'ready' ? state.data : null;
  const loading = !state || state.status === 'loading';
  const failed = state?.status === 'error';
  // Money as text with the currency, or a dash when the backend did not send it.
  const money = (value) => (value === null || value === undefined ? unknown : `${currency} ${formatMoney(value)}`);
  // Facts that the detail knows better than the row, with the row as the fallback.
  const memberName = data?.memberName || transaction.memberName;
  const memberEmail = data?.memberEmail || transaction.memberEmail;
  const description = data?.description || transaction.description;
  const amount = data?.amount ?? transaction.amount;
  const method = data?.method || transaction.method;
  const receiptUrl = data?.receiptUrl || transaction.receiptUrl;
  const typeLabel = data?.typeLabel || transaction.typeLabel;
  const isRefund = amount < 0;
  const settled = transaction.tone === 'success';

  // Render the drawer; the footer holds the print link and the receipt button.
  return (
    <Drawer
      title={transaction.reference}
      description={formatGymDateTime(data?.createdAt || transaction.createdAt)}
      onClose={onClose}
      locked={sending}
      className="text-[11px]"
      footer={(close) => (
        <div className="flex w-full flex-col gap-2">
          {receiptUrl && (
            <Button href={receiptUrl} size="md" icon={<PrintIcon aria-hidden="true" className="size-4" />} className="w-full uppercase tracking-wide">
              {printLabel}
            </Button>
          )}
          {!isRefund && (
            <Button type="button" size="md" variant="dark" disabled={sending} onClick={() => onSendReceipt(transaction)} icon={<ReceiptIcon aria-hidden="true" className="size-4" />} className="w-full uppercase tracking-wide">
              {sending ? receiptBusyLabel : receiptLabel}
            </Button>
          )}
          <Button type="button" size="xs" variant="soft" disabled={sending} onClick={close} className="self-end">
            {closeLabel}
          </Button>
        </div>
      )}
    >
      <FormAlert status={notice.status} message={notice.message} />

      {/* Status and amount. */}
      <section aria-label={title} className={cn('flex items-center justify-between gap-3 rounded-xl border p-3', settled ? 'border-emerald-200 bg-emerald-50' : 'border-gold/30 bg-cream/70')}>
        <div className="min-w-0">
          <p className={cn('flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide', settled ? 'text-emerald-700' : 'text-charcoal')}>
            <StatusIcon aria-hidden="true" className="size-4 shrink-0" />
            {transaction.statusLabel}
          </p>
          {settled && <p className="text-[10px] uppercase tracking-wide text-muted">{settledNote}</p>}
        </div>
        <p className={cn('shrink-0 text-xl font-extrabold sm:text-2xl', settled ? 'text-emerald-700' : 'text-charcoal')}>{money(amount)}</p>
      </section>

      {/* Customer. */}
      <section aria-label={sections.customer} className="rounded-xl bg-alabaster/70 p-3">
        <BlockTitle>{sections.customer}</BlockTitle>
        <p className="text-xs font-extrabold">{memberName || unknown}</p>
        <p className="break-all text-[10px] text-muted">{[memberEmail, data?.memberId ? `${memberIdPrefix}${data.memberId}` : ''].filter(Boolean).join(' · ')}</p>
      </section>

      {/* Line item with the totals. */}
      <section aria-label={sections.items} className="rounded-xl bg-alabaster/70 p-3">
        <BlockTitle>{sections.items}</BlockTitle>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="break-words text-xs font-bold">{description || unknown}</p>
            {typeLabel && (
              <p className="text-[10px] uppercase tracking-wide text-muted">
                {typePrefix} {typeLabel}
              </p>
            )}
          </div>
          <p className="shrink-0 text-xs font-bold">{money(data?.subtotal ?? amount)}</p>
        </div>
        {loading && (
          <p className="mt-2 flex items-center gap-2 text-muted">
            <Spinner className="size-4 text-gold" />
            {loadingLabel}
          </p>
        )}
        {failed && (
          <div role="alert" className="mt-2 flex flex-wrap items-center gap-2">
            <p className="text-muted">{partialMessage}</p>
            <Button type="button" variant="soft" size="xs" onClick={() => onRetry(transaction)}>
              {retryLabel}
            </Button>
          </div>
        )}
        {data && (
          <dl className="mt-2 flex flex-col gap-1.5 border-t border-gold/25 pt-2">
            <TotalLine label={columns.subtotal} value={money(data.subtotal)} />
            <TotalLine label={data.vatRate !== null ? taxWithRate(data.vatRate) : columns.tax} value={money(data.tax)} />
            <TotalLine strong label={columns.total} value={money(data.amount)} />
          </dl>
        )}
      </section>

      {/* Payment method and the reference of the gateway. */}
      <section aria-label={sections.payment} className="rounded-xl bg-alabaster/70 p-3">
        <BlockTitle>{sections.payment}</BlockTitle>
        <p className="text-xs font-extrabold uppercase">{method || unknown}</p>
        {data?.gatewayReference && (
          <p className="mt-1 break-all text-[10px] text-muted">
            {sections.reference}: <span className="font-mono">{data.gatewayReference}</span>
          </p>
        )}
      </section>

      {/* Invoice behind the transaction. */}
      {data?.invoice && (
        <section aria-label={sections.invoice} className="rounded-xl bg-alabaster/70 p-3">
          <BlockTitle>{sections.invoice}</BlockTitle>
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold">{data.invoice.number}</span>
            {data.invoice.status && <StatusPill tone="neutral">{data.invoice.status}</StatusPill>}
          </p>
        </section>
      )}
    </Drawer>
  );
}
