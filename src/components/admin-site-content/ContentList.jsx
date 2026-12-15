// Import shared pieces.
import Reveal from '../ui/Reveal';
import AsyncState from '../ui/AsyncState';
import PanelCard from '../member-shared/PanelCard';
import ListPagination from '../admin-shared/ListPagination';
import TextEntry from './TextEntry';
import ImageEntry from './ImageEntry';
// Import texts.
import { adminSiteContentText } from '../../data/admin/siteContent';

// Entries of the open scope, one page at a time, with the pagination below.
export default function ContentList({ content }) {
  // Read the texts of the list.
  const { empty, paginationLabel, entriesLoadingLabel, entriesErrorMessage, summary } = adminSiteContentText;
  const { visible, total, page, pageCount, setPage, firstIndex, entriesState } = content;
  const EntryCard = content.kind === 'image' ? ImageEntry : TextEntry;

  // Render the entries, or a short message when the scope is empty; the toolbar above stays on screen while the entries load.
  return (
    <AsyncState loading={entriesState.loading} error={entriesState.error} onRetry={entriesState.retry} loadingLabel={entriesLoadingLabel} errorMessage={entriesErrorMessage}>
      <div className="flex min-w-0 flex-col gap-2">
        {total === 0 ? (
          <PanelCard className="p-6 text-center text-[11px] text-muted sm:text-xs">{empty[content.kind]}</PanelCard>
        ) : (
          <ul aria-live="polite" className="flex flex-col gap-2">
            {visible.map((entry) => (
              <li key={entry.key}>
                <Reveal from="up" distance={20} duration={0.4}>
                  <EntryCard entry={entry} content={content} />
                </Reveal>
              </li>
            ))}
          </ul>
        )}
        {pageCount > 1 && (
          <PanelCard>
            <ListPagination
              label={paginationLabel}
              page={page}
              pageCount={pageCount}
              onPageChange={setPage}
              summary={
                <>
                  {summary.showing} <span className="font-bold text-charcoal">{firstIndex + 1}</span> {summary.to} <span className="font-bold text-charcoal">{firstIndex + visible.length}</span> {summary.of} <span className="font-bold text-charcoal">{total.toLocaleString('en-US')}</span>
                </>
              }
            />
          </PanelCard>
        )}
      </div>
    </AsyncState>
  );
}
