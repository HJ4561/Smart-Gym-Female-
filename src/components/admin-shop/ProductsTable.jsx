// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import AsyncState from '../ui/AsyncState';
import PanelCard from '../member-shared/PanelCard';
import AdminTableHead from '../admin-shared/AdminTableHead';
import ConfirmStep from '../admin-shared/ConfirmStep';
import ListPagination from '../admin-shared/ListPagination';
import ProductRow from './ProductRow';
// Import texts.
import { adminShopProductsText } from '../../data/admin/shopProducts';

// Table of products on tablets and desktops, cards on phones, with the delete question and the pagination.
export default function ProductsTable({ shop }) {
  // Read the texts of the table and of the delete step.
  const { table, deleteStep, listLoadingLabel, listErrorMessage } = adminShopProductsText;
  const { visible, total, page, pageCount, setPage, rowBusy } = shop;

  // Build the delete question of a product when it is open; a refusal offers to hide the product instead.
  const confirmFor = (product) =>
    shop.deleteId === product.id ? (
      <ConfirmStep question={deleteStep.question(product)} confirmLabel={deleteStep.confirm} busy={shop.deleteBusy} error={shop.deleteError} onConfirm={() => shop.confirmDelete(product)} onCancel={shop.cancelDelete}>
        {shop.deleteError && product.active && (
          <Button type="button" size="sm" variant="soft" disabled={shop.deleteBusy || rowBusy} onClick={() => shop.hideInstead(product)}>
            {deleteStep.hideInstead}
          </Button>
        )}
      </ConfirmStep>
    ) : null;

  // Props shared by both layouts of a row.
  const rowProps = (product) => ({ product, lowIds: shop.lowIds, busy: rowBusy, onEdit: shop.openEdit, onToggleActive: shop.toggleActive, onWithdraw: shop.withdrawRequest, onDelete: shop.requestDelete, confirmSlot: confirmFor(product) });

  // Render the list and the pagination.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <AsyncState loading={shop.listLoading} error={shop.listError} onRetry={shop.reloadList} loadingLabel={listLoadingLabel} errorMessage={listErrorMessage}>
          <div aria-live="polite">
            {total === 0 ? (
              <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">{table.emptyMessage}</p>
            ) : (
              <>
                {/* Table layout for tablets and desktops. */}
                <div className="hidden md:block">
                  <table className="w-full text-left">
                    <caption className="sr-only">{table.caption}</caption>
                    <AdminTableHead columns={table.columns} />
                    <tbody>
                      {visible.map((product) => (
                        <ProductRow key={product.id} variant="row" {...rowProps(product)} />
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Card layout for phones. */}
                <ul className="flex flex-col gap-1.5 md:hidden">
                  {visible.map((product) => (
                    <ProductRow key={product.id} variant="card" {...rowProps(product)} />
                  ))}
                </ul>
              </>
            )}
          </div>
          <ListPagination
            label={table.paginationLabel}
            page={page}
            pageCount={pageCount}
            onPageChange={setPage}
            summary={
              <>
                {table.summaryShowing} <span className="font-bold text-charcoal">{visible.length}</span> {table.summaryOf} <span className="font-bold text-charcoal">{total}</span> {table.summarySuffix}
              </>
            }
          />
        </AsyncState>
      </PanelCard>
    </Reveal>
  );
}
