// Import shared pieces.
import Reveal from '../ui/Reveal';
import AsyncState from '../ui/AsyncState';
import PanelCard from '../member-shared/PanelCard';
import AdminTableHead from '../admin-shared/AdminTableHead';
import ListPagination from '../admin-shared/ListPagination';
import OrderRow from './OrderRow';
import OrderDetail from './OrderDetail';
// Import texts.
import { adminShopOrdersText } from '../../data/admin/shopOrders';

// Table of orders on tablets and desktops, cards on phones, with the summary, the pagination and the side drawer of the open order.
export default function OrdersTable({ shop }) {
  // Read the texts of the table.
  const { table, summary, loadingLabel, errorMessage } = adminShopOrdersText;
  const { visible, total, page, pageCount, setPage, statusBusy, counts } = shop;

  // Props shared by both layouts of a row.
  const rowProps = (order) => ({
    order,
    busy: statusBusy,
    onChangeStatus: shop.changeStatus,
    onToggleDetail: shop.toggleDetail,
  });
  // The order whose detail is open in the side drawer, when it is on the shown page.
  const openOrder = visible.find((order) => order.number === shop.openNumber);

  // Render the list and the pagination.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <AsyncState loading={shop.loading} error={shop.error} onRetry={shop.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
          <div aria-live="polite">
            {total === 0 ? (
              <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">{table.emptyMessage}</p>
            ) : (
              <>
                {/* Table layout for tablets and desktops; a narrow tablet scrolls the table sideways instead of squeezing it. */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left">
                    <caption className="sr-only">{table.caption}</caption>
                    <AdminTableHead columns={table.columns} />
                    <tbody>
                      {visible.map((order) => (
                        <OrderRow key={order.number} variant="row" {...rowProps(order)} />
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Card layout for phones. */}
                <ul className="flex flex-col gap-1.5 md:hidden">
                  {visible.map((order) => (
                    <OrderRow key={order.number} variant="card" {...rowProps(order)} />
                  ))}
                </ul>
              </>
            )}
          </div>
          <ListPagination
            label={table.paginationLabel}
            previousLabel={table.previousLabel}
            nextLabel={table.nextLabel}
            iconOnlySteps
            page={page}
            pageCount={pageCount}
            onPageChange={setPage}
            summary={
              <>
                {summary.showing} <span className="font-bold text-charcoal">{visible.length}</span> {summary.of} <span className="font-bold text-charcoal">{total}</span> {summary.suffix} (
                <span className="font-bold text-gold-deep">
                  {counts.open} {summary.pendingSuffix}
                </span>
                )
              </>
            }
          />
        </AsyncState>
        {openOrder && <OrderDetail order={openOrder} shop={shop} />}
      </PanelCard>
    </Reveal>
  );
}
