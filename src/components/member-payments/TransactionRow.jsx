// Import shared pieces.
import StatusPill from "../member-shared/StatusPill";
// Import texts and helpers.
import { paymentsText } from "../../data/member/payments";
import { formatPaymentDate } from "../../utils/buildPaymentsModel";
import { formatPrice } from "../../utils/formatPrice";
// Import the shared table styles.
import { tableRowTopClass } from "../../constants/tableStyles";

// Action that gives the receipt of one transaction.
// With an official receipt link it is a link that opens the receipt page in a new tab; without one it is a button that downloads a text receipt, disabled while the receipt is being prepared.
function ReceiptButton({ transaction, onReceipt, busy }) {
  // Read the labels and the icons of the action.
  const {
    receiptLabel,
    receiptBusy,
    receiptIcon: Icon,
    receiptLinkIcon: LinkIcon,
  } = paymentsText.ledger;
  if (transaction.receiptUrl) {
    return (
      <a
        href={transaction.receiptUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${receiptLabel}: ${transaction.description || transaction.reference}`}
        className="inline-flex items-center gap-1 text-[10px] font-bold text-gold-deep hover:underline"
      >
        <LinkIcon aria-hidden="true" className="size-3.5" />
        {receiptLabel}
      </a>
    );
  }
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => onReceipt(transaction)}
      aria-label={`${receiptLabel}: ${transaction.description || transaction.reference}`}
      className="inline-flex items-center gap-1 text-[10px] font-bold text-gold-deep hover:underline disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {busy ? receiptBusy : receiptLabel}
    </button>
  );
}

// Small round badge with the icon of the transaction type.
function TypeIcon({ type }) {
  const { typeIcons, fallbackTypeIcon } = paymentsText.ledger;
  const Icon = typeIcons[type] ?? fallbackTypeIcon;
  return (
    <span
      aria-hidden="true"
      className="grid size-7 shrink-0 place-items-center rounded-lg bg-cream text-sm text-gold-dark"
    >
      <Icon />
    </span>
  );
}

// One transaction, rendered as a table row on tablets and desktops and as a card on phones.
export default function TransactionRow({
  transaction,
  variant,
  onReceipt,
  busy = false,
}) {
  // Read the currency code.
  const { currency } = paymentsText;
  // Convert the date-time of the backend into a readable calendar date.
  const date = formatPaymentDate(transaction.createdAt);
  // Name of the description cell; a transaction without a description still shows its type.
  const description = transaction.description || transaction.typeLabel;

  // Render a mobile card when requested.
  if (variant === "card") {
    return (
      <li className="flex flex-col gap-1 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-center justify-between gap-2">
          <p className="font-bold text-gold-dark">{date}</p>
          <StatusPill tone={transaction.tone}>
            {transaction.statusLabel}
          </StatusPill>
        </div>
        <p className="flex items-center gap-2 font-bold">
          <TypeIcon type={transaction.type} />
          <span className="min-w-0">{description}</span>
        </p>
        {/* Type and method share one line on phones. */}
        <p className="text-muted">
          {[transaction.typeLabel, transaction.method]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className="flex items-center justify-between gap-2">
          <p className="font-bold">
            {currency} {formatPrice(transaction.amount)}
          </p>
          <ReceiptButton
            transaction={transaction}
            onReceipt={onReceipt}
            busy={busy}
          />
        </div>
      </li>
    );
  }

  // Render a table row for larger screens.
  return (
    <tr className={tableRowTopClass}>
      <td className="whitespace-nowrap py-1.5 pl-3 pr-2 text-muted">{date}</td>
      <td className="px-2 py-1.5 font-bold">
        <span className="flex items-center gap-2">
          <TypeIcon type={transaction.type} />
          <span className="min-w-0">{description}</span>
        </span>
      </td>
      <td className="px-2 py-1.5 text-muted">{transaction.typeLabel}</td>
      <td className="px-2 py-1.5 text-muted">{transaction.method}</td>
      <td className="whitespace-nowrap px-2 py-1.5 font-bold">
        {currency} {formatPrice(transaction.amount)}
      </td>
      <td className="px-2 py-1.5">
        <StatusPill tone={transaction.tone}>
          {transaction.statusLabel}
        </StatusPill>
      </td>
      <td className="py-1.5 pl-2 pr-3">
        <ReceiptButton
          transaction={transaction}
          onReceipt={onReceipt}
          busy={busy}
        />
      </td>
    </tr>
  );
}
