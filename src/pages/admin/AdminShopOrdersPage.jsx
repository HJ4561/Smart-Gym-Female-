// Import shared pieces.
import Seo from '../../components/layout/Seo';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the order sections.
import OrderFilters from '../../components/admin-shop/OrderFilters';
import OrdersTable from '../../components/admin-shop/OrdersTable';
import ReviewList from '../../components/admin-shop/ReviewList';
// Import the hook and the texts.
import { useShopOrders } from '../../hooks/useShopOrders';
import { adminShopOrdersText } from '../../data/admin/shopOrders';
import { t as tr } from '../../i18n/translate';

// Shop orders: the orders with status chips, search and period, the fulfilment actions, the refunds and the payments to review.
export default function AdminShopOrdersPage() {
  // Read the texts and icons of the header.
  const { header } = adminShopOrdersText;
  const { exportIcon: ExportIcon } = header;
  // Get the state and actions of the order list.
  const shop = useShopOrders();

  // Render the header, the toolbar, the notice and either the orders or the payments in review.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Shop Orders")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-shop-orders-title">
        <Button type="button" variant="light" size="sm" onClick={shop.exportOrders} icon={<ExportIcon aria-hidden="true" className="size-4" />} className="shadow-card">
          {header.exportLabel}
        </Button>
      </MemberPageHeader>
      <OrderFilters shop={shop} />
      <FormAlert status={shop.notice.status} message={shop.notice.message} />
      {shop.chip === 'review' ? <ReviewList shop={shop} /> : <OrdersTable shop={shop} />}
    </div>
  );
}
