// Import shared pieces.
import Reveal from "../ui/Reveal";
import FilterToolbar from "../ui/FilterToolbar";
import PanelCard from "../member-shared/PanelCard";
import AsyncState from "../ui/AsyncState";
import TransactionRow from "./TransactionRow";
import TransactionDateRange from "./TransactionDateRange";
// Import the hook, texts and the class merging helper.
import { usePaymentLedger } from "../../hooks/usePaymentLedger";
import { paymentsText } from "../../data/member/payments";
import { cn } from "../../utils/cn";
// Import the shared table styles.
import { tableHeadRowClass } from "../../constants/tableStyles";
import { t as tr_ } from '../../i18n/translate';

// Shared look of the previous and next buttons.
const stepClass =
  "rounded-full bg-alabaster px-2.5 py-1 text-[10.5px] font-semibold transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50";

// Searchable, filterable and paginated list of transactions.
export default function TransactionLedger({ transactions }) {
  // Read the texts and icons of the card.
  const {
    eyebrow,
    title,
    searchPlaceholder,
    searchLabel,
    filterName,
    statusName,
    statusOptions,
    typeName,
    typeOptions,
    loadingLabel,
    errorMessage,
    allMethodsLabel,
    columns,
    previous,
    next,
    paginationLabel,
    emptyMessage,
    noMatchMessage,
    latestLimit,
    latestNote,
    showingPrefix,
    showingMiddle,
    showingSuffix,
  } = paymentsText.ledger;
  // Get the ledger state and actions.
  const ledger = usePaymentLedger(transactions);
  // Number of transactions shown on the current page.
  const shown = ledger.visible.length;

  // Render the heading with the search tools, the list and the pagination.
  return (
    <Reveal from="right" distance={50} duration={0.7}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
              {eyebrow}
            </p>
            <h2 className="text-base font-bold leading-tight sm:text-lg">
              {title}
            </h2>
          </div>
          <FilterToolbar
            look="member"
            search={{
              value: ledger.query,
              onChange: ledger.changeQuery,
              placeholder: searchPlaceholder,
              label: searchLabel,
            }}
            filters={[
              {
                id: "status",
                label: statusName,
                value: ledger.status,
                onChange: ledger.changeStatus,
                options: statusOptions,
              },
              {
                id: "type",
                label: typeName,
                value: ledger.type,
                onChange: ledger.changeType,
                options: typeOptions,
              },
              {
                id: "method",
                label: filterName,
                value: ledger.method,
                onChange: ledger.changeMethod,
                options: [
                  { value: "", label: allMethodsLabel },
                  ...ledger.methods.map((method) => ({
                    value: method,
                    label: method,
                  })),
                ],
              },
            ]}
            panelExtra={<TransactionDateRange ledger={ledger} />}
            extraActiveCount={ledger.dateFilterCount}
            onResetExtra={ledger.clearDates}
          />
        </div>

        {/* Short message when the receipt of a transaction could not be downloaded. */}
        {ledger.receiptError && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-2.5 text-[10.5px] font-semibold text-red-700"
          >
            {ledger.receiptError}
          </p>
        )}

        <AsyncState
          loading={ledger.loading}
          error={ledger.error}
          onRetry={ledger.reload}
          loadingLabel={loadingLabel}
          errorMessage={errorMessage}
        >
          <div aria-live="polite">
            {ledger.total === 0 ? (
              <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">
                {transactions.length === 0 ? emptyMessage : noMatchMessage}
              </p>
            ) : (
              <>
                {/* Table layout for tablets and desktops. */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left">
                    <caption className="sr-only">{title}</caption>
                    <thead>
                      <tr className={tableHeadRowClass}>
                        {columns.map((column, index) => (
                          <th
                            key={column}
                            scope="col"
                            className={cn(
                              "px-2 py-1.5",
                              index === 0 && "rounded-l-md pl-3",
                              index === columns.length - 1 && "rounded-r-md",
                            )}
                          >
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {ledger.visible.map((transaction) => (
                        <TransactionRow
                          key={transaction.id}
                          transaction={transaction}
                          variant="row"
                          onReceipt={ledger.downloadReceipt}
                          busy={ledger.receiptBusyId === transaction.reference}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Card layout for phones. */}
                <ul className="flex flex-col gap-1.5 md:hidden">
                  {ledger.visible.map((transaction) => (
                    <TransactionRow
                      key={transaction.id}
                      transaction={transaction}
                      variant="card"
                      onReceipt={ledger.downloadReceipt}
                      busy={ledger.receiptBusyId === transaction.reference}
                    />
                  ))}
                </ul>
              </>
            )}
          </div>

        </AsyncState>

        {/* The backend returns the latest transactions only; a full list may have older rows behind it. */}
        {transactions.length === latestLimit && (
          <p className="text-[10px] text-muted sm:text-[10.5px]">
            {latestNote}
          </p>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[10px] text-muted sm:text-[10.5px]">
            {showingPrefix}{" "}
            <span className="font-bold text-charcoal">{shown}</span>{" "}
            {showingMiddle} {ledger.total} {showingSuffix}
          </p>
          <nav aria-label={paginationLabel} className="flex items-center gap-1">
            <button
              type="button"
              disabled={ledger.page <= 1}
              onClick={() => ledger.setPage(ledger.page - 1)}
              className={stepClass}
            >
              {previous}
            </button>
            {Array.from(
              { length: ledger.pageCount },
              (_, index) => index + 1,
            ).map((number) => (
              <button
                key={number}
                type="button"
                aria-label={tr_(`Page ${number}`)}
                aria-current={number === ledger.page ? "page" : undefined}
                onClick={() => ledger.setPage(number)}
                className={cn(
                  "size-7 rounded-full text-[10.5px] font-semibold transition-colors",
                  number === ledger.page
                    ? "bg-gold text-charcoal"
                    : "bg-alabaster hover:bg-gold-soft",
                )}
              >
                {number}
              </button>
            ))}
            <button
              type="button"
              disabled={ledger.page >= ledger.pageCount}
              onClick={() => ledger.setPage(ledger.page + 1)}
              className={stepClass}
            >
              {next}
            </button>
          </nav>
        </div>
      </PanelCard>
    </Reveal>
  );
}
