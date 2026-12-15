// Import shared pieces.
import AsyncState from '../ui/AsyncState';
import PanelCard from '../member-shared/PanelCard';
import ListPagination from '../admin-shared/ListPagination';
import ZatcaEventRow from './ZatcaEventRow';
// Import the hook and the texts.
import { useZatcaEvents } from '../../hooks/useZatcaEvents';
import { adminZatcaText } from '../../data/admin/zatca';

// Activity tab: who did what and when for every e-invoicing action, newest first, paged in the browser.
export default function ZatcaActivityTab() {
  // Read the texts of the tab.
  const { listLabel, emptyMessage, errorMessage, loadingLabel, paginationLabel, summary } = adminZatcaText.activity;
  const events = useZatcaEvents();

  // Render the list and the pagination.
  return (
    <PanelCard className="flex flex-col gap-3">
      <AsyncState loading={events.loading} error={events.error} empty={!events.loading && !events.error && events.total === 0} onRetry={events.reload} loadingLabel={loadingLabel} errorMessage={errorMessage} emptyMessage={emptyMessage}>
        <ul aria-label={listLabel} className="flex flex-col gap-1.5">
          {events.items.map((event) => (
            <ZatcaEventRow key={event.id} event={event} />
          ))}
        </ul>
        {events.pageCount > 1 && <ListPagination summary={summary(events.from, events.to, events.total)} page={events.page} pageCount={events.pageCount} onPageChange={events.setPage} label={paginationLabel} />}
      </AsyncState>
    </PanelCard>
  );
}
