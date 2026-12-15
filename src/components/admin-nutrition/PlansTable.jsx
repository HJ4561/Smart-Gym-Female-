// Import shared pieces.
import Reveal from '../ui/Reveal';
import AsyncState from '../ui/AsyncState';
import PanelCard from '../member-shared/PanelCard';
import AdminTableHead from '../admin-shared/AdminTableHead';
import ListPagination from '../admin-shared/ListPagination';
import PlanRow from './PlanRow';
// Import texts.
import { adminNutritionText } from '../../data/admin/nutrition';

// Table of nutrition plans on tablets and desktops, cards on phones, with the pagination below.
export default function PlansTable({ queue, onInbody }) {
  // Read the texts of the table.
  const { caption, columns, emptyMessage, paginationLabel, summaryShowing, summaryOf, summarySuffix, listLoadingLabel, listErrorMessage } = adminNutritionText.table;
  const { visible, total, page, pageCount, setPage } = queue;

  // Render the list and the pagination.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <AsyncState loading={queue.listLoading} error={queue.listError} onRetry={queue.reloadList} loadingLabel={listLoadingLabel} errorMessage={listErrorMessage}>
          <div aria-live="polite">
            {total === 0 ? (
              <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">{emptyMessage}</p>
            ) : (
              <>
                {/* Table layout for tablets and desktops. */}
                <div className="hidden md:block">
                  <table className="w-full text-left">
                    <caption className="sr-only">{caption}</caption>
                    <AdminTableHead columns={columns} />
                    <tbody>
                      {visible.map((plan) => (
                        <PlanRow key={plan.id} plan={plan} variant="row" onOpen={queue.openEditor} onInbody={onInbody} />
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Card layout for phones. */}
                <ul className="flex flex-col gap-1.5 md:hidden">
                  {visible.map((plan) => (
                    <PlanRow key={plan.id} plan={plan} variant="card" onOpen={queue.openEditor} onInbody={onInbody} />
                  ))}
                </ul>
              </>
            )}
          </div>
          <ListPagination
            label={paginationLabel}
            page={page}
            pageCount={pageCount}
            onPageChange={setPage}
            summary={
              <>
                {summaryShowing} <span className="font-bold text-charcoal">{visible.length}</span> {summaryOf} <span className="font-bold text-charcoal">{total}</span> {summarySuffix}
              </>
            }
          />
        </AsyncState>
      </PanelCard>
    </Reveal>
  );
}
