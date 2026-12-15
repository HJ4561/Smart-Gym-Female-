// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import ApprovalStatePill from './ApprovalStatePill';
import ProductThumb from './ProductThumb';
import RowActionsMenu from '../admin-shared/RowActionsMenu';
// Import texts and helpers.
import { adminShopProductsText } from '../../data/admin/shopProducts';
import { formatMoney } from '../../utils/formatMoney';
// Import the shared table styles.
import { tableRowClass } from '../../constants/tableStyles';


// Price of a product; an original price that is higher than the price is shown struck through next to it.
function PriceInfo({ product }) {
  const { currency } = adminShopProductsText;
  return (
    <span className="whitespace-nowrap">
      <span className="font-bold">
        {currency} {formatMoney(product.price)}
      </span>
      {product.originalPrice !== null && product.originalPrice > product.price && (
        <span className="ml-1.5 text-[10px] text-muted line-through">
          {currency} {formatMoney(product.originalPrice)}
        </span>
      )}
    </span>
  );
}

// Stock level as a number and a pill; a product without a known stock shows neither.
function StockInfo({ product, lowIds }) {
  // Read the pill definitions.
  const { stock } = adminShopProductsText;
  if (product.stock === null) return null;
  const level = product.stock === 0 ? stock.out : lowIds.has(product.id) ? stock.low : stock.ok;
  return (
    <div className="flex items-center gap-1.5">
      <span className="font-bold">{product.stock}</span>
      <StatusPill tone={level.tone}>{level.label}</StatusPill>
    </div>
  );
}

// Three-dot menu with the edit action, the action that hides or shows the product, the action that withdraws a waiting request and the delete action.
function ProductActions({ product, busy, onEdit, onToggleActive, onWithdraw, onDelete }) {
  // Read the labels and icons of the actions.
  const { editLabel, editIcon, hideLabel, showLabel, hideIcon, showIcon, withdrawLabel, withdrawIcon, deleteLabel, deleteIcon } = adminShopProductsText.table;
  const items = [
    { key: 'edit', ariaLabel: `${editLabel} ${product.name}`, label: editLabel, icon: editIcon, onSelect: () => onEdit(product) },
    // A visible product offers to hide it and a hidden one offers to show it.
    { key: 'toggle', ariaLabel: `${product.active ? hideLabel : showLabel}: ${product.name}`, label: product.active ? hideLabel : showLabel, icon: product.active ? hideIcon : showIcon, onSelect: () => onToggleActive(product) },
    // A staff member can take back a change that waits for an administrator.
    ...(onWithdraw && product.pendingIds.length > 0 ? [{ key: 'withdraw', ariaLabel: `${withdrawLabel}: ${product.name}`, label: withdrawLabel, icon: withdrawIcon, onSelect: () => onWithdraw(product) }] : []),
    { key: 'delete', ariaLabel: `${deleteLabel}: ${product.name}`, label: deleteLabel, icon: deleteIcon, danger: true, onSelect: () => onDelete(product) },
  ];
  return (
    <div className="flex justify-end">
      <RowActionsMenu name={product.name} items={items} busy={busy} />
    </div>
  );
}

// One product, rendered as a table row on tablets and desktops and as a card on phones; "confirmSlot" holds the open delete question.
export default function ProductRow({ product, lowIds, variant, busy, onEdit, onToggleActive, onWithdraw, onDelete, confirmSlot }) {
  // Read the status definitions and the number of table columns.
  const { statuses, table } = adminShopProductsText;
  const status = product.active ? statuses.onSale : statuses.hidden;

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-start gap-2.5">
          <ProductThumb product={product} />
          <div className="min-w-0 flex-1">
            <p className="text-[10.5px] font-bold leading-tight">{product.name}</p>
            {product.priceNote && <p className="text-[10px] text-muted">{product.priceNote}</p>}
            <p className="font-mono text-[10px] text-muted">{product.sku}</p>
            <p className="text-muted">{product.categoryName}</p>
          </div>
          <p className="shrink-0 text-xs">
            <PriceInfo product={product} />
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StockInfo product={product} lowIds={lowIds} />
          <span className="flex flex-wrap items-center gap-1">
            <StatusPill tone={status.tone}>{status.label}</StatusPill>
            <ApprovalStatePill item={product} />
          </span>
        </div>
        <div className="flex justify-end">
          <ProductActions product={product} busy={busy} onEdit={onEdit} onToggleActive={onToggleActive} onWithdraw={onWithdraw} onDelete={onDelete} />
        </div>
        {confirmSlot}
      </li>
    );
  }

  // Render a table row for larger screens, followed by a row for the delete question when it is open.
  return (
    <>
      <tr className={tableRowClass}>
        <td className="py-1.5 pl-3 pr-2">
          <ProductThumb product={product} />
        </td>
        <td className="px-2 py-1.5">
          <p className="text-[10.5px] font-bold leading-tight">{product.name}</p>
          {product.priceNote && <p className="text-[10px] text-muted">{product.priceNote}</p>}
          <p className="font-mono text-[10px] text-muted">{product.sku}</p>
        </td>
        <td className="px-2 py-1.5 text-muted">{product.categoryName}</td>
        <td className="px-2 py-1.5">
          <PriceInfo product={product} />
        </td>
        <td className="px-2 py-1.5">
          <StockInfo product={product} lowIds={lowIds} />
        </td>
        <td className="px-2 py-1.5">
          <span className="flex flex-wrap items-center gap-1">
            <StatusPill tone={status.tone}>{status.label}</StatusPill>
            <ApprovalStatePill item={product} />
          </span>
        </td>
        <td className="py-1.5 pl-2 pr-3">
          <ProductActions product={product} busy={busy} onEdit={onEdit} onToggleActive={onToggleActive} onWithdraw={onWithdraw} onDelete={onDelete} />
        </td>
      </tr>
      {confirmSlot && (
        <tr>
          <td colSpan={table.columns.length} className="px-3 pb-2">
            {confirmSlot}
          </td>
        </tr>
      )}
    </>
  );
}
