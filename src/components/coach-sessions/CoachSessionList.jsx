// Import shared pieces.
import ListPagination from '../admin-shared/ListPagination';
import CoachSessionRow from './CoachSessionRow';
// Import texts.
import { coachSessionsText } from '../../data/coach/sessions';

// List of the sessions of one tab with the empty text, the text for a search or filter without a match, and the browser pagination when the list is long.
export default function CoachSessionList({ tab, sessions }) {
  // Read the texts of the list.
  const { emptyMessages, emptyFilteredMessage, row, pagination } = coachSessionsText;
  const { visible, total, page, pageCount, setPage, rowBusy, cancelId, cancelBusy } = sessions;
  // The moment that decides which sessions have started is read once per render, so every row agrees.
  const now = new Date();

  // Render the empty text, or the rows and the pagination.
  return (
    <div aria-live="polite" className="flex flex-col gap-3">
      {total === 0 ? (
        <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">{sessions.filtered ? emptyFilteredMessage : emptyMessages[tab]}</p>
      ) : (
        <>
          <ul aria-label={row.listLabel} className="flex flex-col gap-2.5">
            {visible.map((session) => (
              <CoachSessionRow
                key={session.id}
                session={session}
                now={now}
                busy={rowBusy}
                confirming={cancelId === session.id}
                cancelBusy={cancelBusy}
                onComplete={sessions.complete}
                onNoShow={sessions.markNoShow}
                onChange={sessions.requestChange}
                onRequestCancel={sessions.requestCancel}
                onConfirmCancel={sessions.confirmCancel}
                onDismissCancel={sessions.dismissCancel}
              />
            ))}
          </ul>
          {pageCount > 1 && (
            <ListPagination
              variant="compact"
              label={pagination.label}
              page={page}
              pageCount={pageCount}
              onPageChange={setPage}
              summary={
                <>
                  {pagination.showing} <span className="font-bold text-charcoal">{visible.length}</span> {pagination.of} <span className="font-bold text-charcoal">{total}</span> {pagination.suffix}
                </>
              }
            />
          )}
        </>
      )}
    </div>
  );
}
