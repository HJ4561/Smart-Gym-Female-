// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import InitialsBadge from '../admin-shared/InitialsBadge';
import RowActionsMenu from '../admin-shared/RowActionsMenu';
// Import texts and helpers.
import { adminShopOrdersText } from '../../data/admin/shopOrders';
import { adminShopProductsText } from '../../data/admin/shopProducts';
import { formatMoney } from '../../utils/formatMoney';
import { formatGymDateTime } from '../../utils/formatSessionTime';
import { getOrderPrimaryAction, getPaymentPresentation, getPickupLabel, getStatusPresentation } from '../../utils/buildShopOrderModel';
// Import the shared table styles.
import { tableRowClass } from '../../constants/tableStyles';


// Pill with the payment method of the order; an order that is not paid yet shows a quiet pill.
function PaymentMethod({ paidWith }) {
  const method = getPaymentPresentation(paidWith);
  return (
    <StatusPill tone={method.kind === 'none' ? 'muted' : 'neutral'} icon={method.icon} className="normal-case tracking-normal">
      {method.label}
    </StatusPill>
  );
}

// Three-dot menu with the main fulfilment action of the order, when it has a next step, and the action that opens the detail drawer.
function OrderActions({ order, busy, onChangeStatus, onToggleDetail }) {
  // Read the label and the icon of the view action.
  const { viewLabel, viewIcon } = adminShopOrdersText.table;
  const primary = getOrderPrimaryAction(order);
  const items = [
    primary && { key: 'primary', label: primary.label, icon: primary.icon, disabled: busy, onSelect: () => onChangeStatus(order, primary.status) },
    { key: 'view', ariaLabel: `${viewLabel} ${order.number}`, label: viewLabel, icon: viewIcon, onSelect: () => onToggleDetail(order.number) },
  ];
  return (
    <div className="flex justify-end">
      <RowActionsMenu name={order.number} items={items} />
    </div>
  );
}

// One order, rendered as a table row on tablets and desktops and as a card on phones; the detail opens in a side drawer owned by the table.
export default function OrderRow({ order, variant, busy, onChangeStatus, onToggleDetail }) {
  // Read the texts of the row.
  const { table } = adminShopOrdersText;
  const { currency } = adminShopProductsText;
  const status = getStatusPresentation(order.status);
  // Moment the order was placed, with the date and the time of day on the clock of the gym.
  const placed = formatGymDateTime(order.createdAt) || table.noValue;
  // Place where the order is handed over: a locker or the front desk.
  const pickup = getPickupLabel(order);
  const total = `${currency} ${formatMoney(order.total)}`;

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10.5px] font-bold">{order.number}</p>
            <p className="text-muted">{placed}</p>
          </div>
          <StatusPill tone={status.tone}>{status.label}</StatusPill>
        </div>
        <div className="flex items-center gap-2.5">
          <InitialsBadge name={order.memberName} />
          <div className="min-w-0">
            <p className="text-xs font-bold">{order.memberName}</p>
            <p className="break-all text-muted">{order.memberEmail}</p>
          </div>
        </div>
        <p>{table.items(order.itemCount)}</p>
        {pickup && <p className="text-muted">{pickup}</p>}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <PaymentMethod paidWith={order.paidWith} />
          <p className="text-[10.5px] font-bold">{total}</p>
        </div>
        <OrderActions order={order} busy={busy} onChangeStatus={onChangeStatus} onToggleDetail={onToggleDetail} />
      </li>
    );
  }

  // Render a table row for larger screens.
  return (
    <tr className={tableRowClass}>
      <td className="py-1.5 pl-3 pr-2">
        <p className="text-[10.5px] font-bold">{order.number}</p>
        <p className="text-[10px] text-muted">{placed}</p>
      </td>
      <td className="px-2 py-1.5">
        <div className="flex items-center gap-2">
          <InitialsBadge name={order.memberName} className="size-8" />
          <div className="min-w-0">
            <p className="font-bold">{order.memberName}</p>
            <p className="text-[10px] text-muted">{order.memberEmail}</p>
          </div>
        </div>
      </td>
      <td className="px-2 py-1.5">{pickup || table.noValue}</td>
      <td className="px-2 py-1.5">{table.items(order.itemCount)}</td>
      <td className="px-2 py-1.5">
        <p className="whitespace-nowrap text-[10.5px] font-bold">{total}</p>
      </td>
      <td className="px-2 py-1.5">
        <PaymentMethod paidWith={order.paidWith} />
      </td>
      <td className="px-2 py-1.5">
        <StatusPill tone={status.tone}>{status.label}</StatusPill>
      </td>
      <td className="py-1.5 pl-2 pr-3">
        <OrderActions order={order} busy={busy} onChangeStatus={onChangeStatus} onToggleDetail={onToggleDetail} />
      </td>
    </tr>
  );
}
