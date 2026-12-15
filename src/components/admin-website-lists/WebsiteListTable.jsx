// Import shared pieces.
import Reveal from '../ui/Reveal';
import AsyncState from '../ui/AsyncState';
import PanelCard from '../member-shared/PanelCard';
import AdminTableHead from '../admin-shared/AdminTableHead';
import WebsiteItemRow from './WebsiteItemRow';
// Import texts.
import { adminWebsiteListsText } from '../../data/admin/websiteLists';

// The open list as a table on tablets and desktops and as cards on phones.
export default function WebsiteListTable({ lists }) {
  // Read the texts of the table; the image column exists only for collections with photos.
  const { table, itemsLoadingLabel, itemsErrorMessage } = adminWebsiteListsText;
  const { columns } = table;
  const head = [{ label: columns.order }, ...(lists.schema.hasImage ? [{ label: columns.image }] : []), { label: columns.title }, { label: columns.visible }, { label: columns.actions, align: 'right' }];
  const total = lists.items.length;

  // Render the rows, or a short message when nothing matches.
  return (
    <AsyncState loading={lists.itemsState.loading} error={lists.itemsState.error} onRetry={lists.itemsState.retry} loadingLabel={itemsLoadingLabel} errorMessage={itemsErrorMessage}>
      <Reveal from="up" distance={30} duration={0.6}>
        <PanelCard>
          {lists.filtersActive && total > 1 && <p className="px-4 pt-3 text-[10.5px] font-semibold text-muted">{table.orderHint}</p>}
          <div aria-live="polite">
            {lists.visible.length === 0 ? (
              <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">{total === 0 ? table.emptyList : table.emptyMessage}</p>
            ) : (
              <>
                {/* Table layout for tablets and desktops. */}
                <div className="hidden md:block">
                  <table className="w-full text-left">
                    <caption className="sr-only">{lists.schema.label}</caption>
                    <AdminTableHead columns={head} />
                    <tbody>
                      {lists.visible.map((entry) => (
                        <WebsiteItemRow key={entry.item.id} entry={entry} total={total} variant="row" lists={lists} />
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Card layout for phones. */}
                <ul className="flex flex-col gap-1.5 md:hidden">
                  {lists.visible.map((entry) => (
                    <WebsiteItemRow key={entry.item.id} entry={entry} total={total} variant="card" lists={lists} />
                  ))}
                </ul>
              </>
            )}
          </div>
        </PanelCard>
      </Reveal>
    </AsyncState>
  );
}
