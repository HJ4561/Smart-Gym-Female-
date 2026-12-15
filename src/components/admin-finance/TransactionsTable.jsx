// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
import AdminTableHead from '../admin-shared/AdminTableHead';
import ListPagination from '../admin-shared/ListPagination';
import TransactionFilters from './TransactionFilters';
import TransactionDetailDrawer from './TransactionDetailDrawer';
// Import texts and helpers.
import { adminFinanceText } from '../../data/admin/finance';
import { formatMoney } from '../../utils/formatMoney';
import { formatSessionMoment } from '../../utils/formatSessionTime';
import { cn } from '../../utils/cn';
// Import the shared table styles.
import { tableRowClass } from '../../constants/tableStyles';

// Button that opens the details of a transaction in a side drawer.
function ViewButton({ transaction, onView }) {
  const { viewLabel, viewIcon: ViewIcon } = adminFinanceText.table;
  return (
    <button type="button" onClick={() => onView(transaction)} aria-haspopup="dialog" aria-label={`${viewLabel} ${transaction.reference}`} title={viewLabel} className="grid size-6 place-items-center rounded-full text-sm transition-colors hover:bg-gold-soft">
      <ViewIcon aria-hidden="true" />
    </button>
  );
}

// Card with the search and the filters, the server paged transactions (table on tablets and desktops, cards on phones), the pagination and the detail drawer.
// "ledger" comes from useFinanceTransactions and "detail" from useFinanceTransactionDetail.
export default function TransactionsTable({ ledger, detail, currency }) {
  // Read the texts of the card.
  const { title, countSuffix, columns, loadingLabel, errorMessage, retryLabel, emptyMessage, paginationLabel, pagePrefix } = adminFinanceText.table;
  // Render the heading with its controls, the list and the pagination.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-bold leading-tight sm:text-lg">{title}</h2>
          <span className="rounded-full bg-gold-soft px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-gold-deep">
            {ledger.total} {countSuffix}
          </span>
        </div>
        <TransactionFilters ledger={ledger} />

        <div aria-live="polite" aria-busy={ledger.fetching} className={cn('transition-opacity', ledger.fetching && !ledger.loading && 'opacity-60')}>
          {ledger.loading ? (
            <p className="flex items-center justify-center gap-2 p-6 text-[10.5px] text-muted sm:text-xs">
              <Spinner className="size-4 text-gold" />
              {loadingLabel}
            </p>
          ) : ledger.error ? (
            <div role="alert" className="flex flex-col items-center gap-2 p-6 text-center">
              <p className="text-[10.5px] text-muted sm:text-xs">{errorMessage}</p>
              <Button type="button" variant="dark" size="sm" onClick={ledger.reload}>
                {retryLabel}
              </Button>
            </div>
          ) : ledger.rows.length === 0 ? (
            <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">{emptyMessage}</p>
          ) : (
            <>
              {/* Table layout for tablets and desktops. */}
              <div className="hidden md:block">
                <table className="w-full text-left">
                  <caption className="sr-only">{title}</caption>
                  <AdminTableHead columns={columns} />
                  <tbody>
                    {ledger.rows.map((transaction) => (
                      <tr key={transaction.reference} className={tableRowClass}>
                          <td className="py-1.5 pl-3 pr-2">
                            <p className="font-mono text-[10px] font-bold">{transaction.reference}</p>
                            <p className="text-[10px] text-muted">
                              {formatSessionMoment(transaction.createdAt)} · {transaction.method}
                            </p>
                          </td>
                          <td className="px-2 py-1.5">
                            <p className="font-bold">{transaction.memberName}</p>
                            <p className="break-all text-[10px] text-muted">{transaction.memberEmail}</p>
                          </td>
                          <td className="px-2 py-1.5">{transaction.description}</td>
                          <td className="whitespace-nowrap px-2 py-1.5 font-bold">
                            {currency} {formatMoney(transaction.amount)}
                          </td>
                          <td className="px-2 py-1.5">
                            <StatusPill tone={transaction.tone}>{transaction.statusLabel}</StatusPill>
                          </td>
                          <td className="py-1.5 pl-2 pr-3 text-right">
                            <ViewButton transaction={transaction} onView={detail.open} />
                          </td>
                        </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Card layout for phones. */}
              <ul className="flex flex-col gap-1.5 md:hidden">
                {ledger.rows.map((transaction) => (
                  <li key={transaction.reference} className="flex flex-col gap-1 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] font-bold">{transaction.reference}</p>
                        <p className="text-[10px] text-muted">
                          {formatSessionMoment(transaction.createdAt)} · {transaction.method}
                        </p>
                      </div>
                      <StatusPill tone={transaction.tone}>{transaction.statusLabel}</StatusPill>
                    </div>
                    <p className="font-bold">{transaction.memberName}</p>
                    <p>{transaction.description}</p>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10.5px] font-bold">
                        {currency} {formatMoney(transaction.amount)}
                      </p>
                      <ViewButton transaction={transaction} onView={detail.open} />
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <ListPagination
          label={paginationLabel}
          page={ledger.page}
          pageCount={ledger.pages}
          onPageChange={ledger.setPage}
          summary={
            <span className="uppercase tracking-wide">
              {pagePrefix} {ledger.page} - {ledger.total} {countSuffix}
            </span>
          }
        />
      {detail.current && (
          <TransactionDetailDrawer transaction={detail.current} state={detail.cache[detail.current.reference]} currency={currency} sending={detail.sending} notice={detail.notice} onClose={detail.close} onRetry={detail.retry} onSendReceipt={detail.sendReceipt} />
        )}
      </PanelCard>
    </Reveal>
  );
}
