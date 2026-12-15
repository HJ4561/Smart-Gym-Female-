// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import Spinner from "../ui/Spinner";
import PanelCard from "../member-shared/PanelCard";
import LedgerRow from "./LedgerRow";
// Import the hook, texts and the class merging helper.
import { useAttendanceLedger } from "../../hooks/useAttendanceLedger";
import { attendanceText } from "../../data/member/attendance";
import { cn } from "../../utils/cn";
// Import the shared table styles.
import { tableHeadRowClass } from "../../constants/tableStyles";

// Shared look of the previous and next buttons.
const stepClass =
  "rounded-full bg-alabaster px-2.5 py-1 text-[10.5px] font-semibold transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50";

// Table of the visits with server paging and a CSV export of the whole ledger.
export default function CheckInLedger() {
  // Read the texts and icons of the card.
  const {
    eyebrow,
    title,
    exportLabel,
    exportIcon: ExportIcon,
    columns,
    previous,
    next,
    paginationLabel,
    pageLabel,
    showingPrefix,
    visitsSuffix,
    loadingLabel,
    errorMessage,
    retryLabel,
    emptyMessage,
  } = attendanceText.ledger;
  // Get the page state and the export action.
  const {
    page,
    setPage,
    data,
    loading,
    error,
    reload,
    exportCsv,
    exporting,
    exportError,
  } = useAttendanceLedger();
  const rows = data?.rows ?? [];
  // While the page is unknown the last page number is the current one, so only the way back stays open.
  const totalPages = data?.totalPages ?? page;

  // Render the heading, the table or cards, and the pagination.
  return (
    <Reveal from="up" distance={40} duration={0.7}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
              {eyebrow}
            </p>
            <h2 className="text-base font-bold leading-tight sm:text-lg">
              {title}
            </h2>
            {exportError && (
              <p
                role="alert"
                className="mt-1 text-[10.5px] font-medium text-red-600"
              >
                {exportError}
              </p>
            )}
          </div>
          <Button
            type="button"
            variant="soft"
            size="xs"
            disabled={exporting}
            onClick={exportCsv}
            icon={<ExportIcon aria-hidden="true" />}
          >
            {exportLabel}
          </Button>
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-2 p-6 text-xs text-muted">
            <Spinner className="size-4 text-gold" />
            {loadingLabel}
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="flex flex-col items-center gap-2 p-4 text-center"
          >
            <p className="text-xs text-muted">{errorMessage}</p>
            <Button type="button" size="sm" variant="dark" onClick={reload}>
              {retryLabel}
            </Button>
          </div>
        )}

        {!loading && !error && rows.length === 0 && (
          <p className="p-4 text-center text-[10.5px] text-muted sm:text-xs">
            {emptyMessage}
          </p>
        )}

        {!loading && !error && rows.length > 0 && (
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
                <tbody aria-live="polite">
                  {rows.map((visit) => (
                    <LedgerRow key={visit.id} visit={visit} variant="row" />
                  ))}
                </tbody>
              </table>
            </div>
            {/* Card layout for phones. */}
            <ul className="flex flex-col gap-1.5 md:hidden">
              {rows.map((visit) => (
                <LedgerRow key={visit.id} visit={visit} variant="card" />
              ))}
            </ul>
          </>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[10px] text-muted sm:text-[10.5px]">
            {data &&
              `${showingPrefix} ${rows.length} of ${data.total} ${visitsSuffix}`}
          </p>
          <nav aria-label={paginationLabel} className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage(page - 1)}
              className={stepClass}
            >
              {previous}
            </button>
            <span className="text-[10.5px] font-bold">
              {pageLabel} {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage(page + 1)}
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
