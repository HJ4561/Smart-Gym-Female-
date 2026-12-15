// Import shared pieces.
import Seo from '../../components/layout/Seo';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the order sections of the admin area; the shop portal uses the same lists.
import OrderFilters from '../../components/admin-shop/OrderFilters';
import OrdersTable from '../../components/admin-shop/OrdersTable';
// Import the hook and the texts.
import { useShopOrders } from '../../hooks/useShopOrders';
import { shopPagesText } from '../../data/shop/pages';
import { t as tr } from '../../i18n/translate';

// Shop orders of the shop portal: the orders with status chips, search and period and the fulfilment actions; refunds and payments in review stay with the admins.
export default function ShopOrdersPage() {
  // Read the texts of the header.
  const { orders: header } = shopPagesText;
  // Get the state and actions of the order list without the admin tools.
  const shop = useShopOrders({ adminView: false });

  // Render the header, the toolbar, the notice and the orders.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Shop Orders")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="shop-orders-title" />
      <OrderFilters shop={shop} />
      <FormAlert status={shop.notice.status} message={shop.notice.message} />
      <OrdersTable shop={shop} />
    </div>
  );
}
