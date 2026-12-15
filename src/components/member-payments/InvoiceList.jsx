// Import shared pieces.
import Reveal from "../ui/Reveal";
import PanelCard from "../member-shared/PanelCard";
import InvoiceRow from "./InvoiceRow";
// Import the hook, texts and the class merging helper.
import { useInvoiceList } from "../../hooks/useInvoiceList";
import { paymentsText } from "../../data/member/payments";
import { cn } from "../../utils/cn";
// Import the shared table styles.
import { tableHeadRowClass } from "../../constants/tableStyles";
import { t as tr_ } from '../../i18n/translate';

// Shared look of the previous and next buttons.
const stepClass =
  "rounded-full bg-alabaster px-2.5 py-1 text-[10.5px] font-semibold transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50";

// Paginated list of the invoices of the member, each with a download button.
export default function InvoiceList({ invoices }) {
  // Read the texts of the card.
  const {
    eyebrow,
    title,
    columns,
    emptyMessage,
    paginationLabel,
    previous,
    next,
    showingPrefix,
    showingMiddle,
    showingSuffix,
  } = paymentsText.invoices;
  // Get the page state and the download action.
  const list = useInvoiceList(invoices);

  // Render the heading, the invoices and the pagination.
  return (
    <Reveal from="right" distance={50} duration={0.7} delay={0.1}>
      <PanelCard className="flex flex-col gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
            {eyebrow}
          </p>
          <h2 className="text-base font-bold leading-tight sm:text-lg">
            {title}
          </h2>
        </div>

        {list.total === 0 ? (
          <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">
            {emptyMessage}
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
                  {list.visible.map((invoice) => (
                    <InvoiceRow
                      key={invoice.id}
                      invoice={invoice}
                      variant="row"
                      onDownload={list.download}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            {/* Card layout for phones. */}
            <ul className="flex flex-col gap-1.5 md:hidden">
              {list.visible.map((invoice) => (
                <InvoiceRow
                  key={invoice.id}
                  invoice={invoice}
                  variant="card"
                  onDownload={list.download}
                />
              ))}
            </ul>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[10px] text-muted sm:text-[10.5px]">
                {showingPrefix}{" "}
                <span className="font-bold text-charcoal">
                  {list.visible.length}
                </span>{" "}
                {showingMiddle} {list.total} {showingSuffix}
              </p>
              <nav
                aria-label={paginationLabel}
                className="flex items-center gap-1"
              >
                <button
                  type="button"
                  disabled={list.page <= 1}
                  onClick={() => list.setPage(list.page - 1)}
                  className={stepClass}
                >
                  {previous}
                </button>
                {Array.from(
                  { length: list.pageCount },
                  (_, index) => index + 1,
                ).map((number) => (
                  <button
                    key={number}
                    type="button"
                    aria-label={tr_(`Invoice page ${number}`)}
                    aria-current={number === list.page ? "page" : undefined}
                    onClick={() => list.setPage(number)}
                    className={cn(
                      "size-7 rounded-full text-[10.5px] font-semibold transition-colors",
                      number === list.page
                        ? "bg-gold text-charcoal"
                        : "bg-alabaster hover:bg-gold-soft",
                    )}
                  >
                    {number}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={list.page >= list.pageCount}
                  onClick={() => list.setPage(list.page + 1)}
                  className={stepClass}
                >
                  {next}
                </button>
              </nav>
            </div>
          </>
        )}
      </PanelCard>
    </Reveal>
  );
}
