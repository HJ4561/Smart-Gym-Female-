// Import the icons of the sidebar entries.
import { MdGridView, MdReceiptLong, MdInventory2, MdCategory, MdLocalOffer, MdNotificationsNone, MdPersonOutline } from 'react-icons/md';
// Import the route constants so no address is written twice.
import { SHOP_ROUTES } from '../../constants/routes';

// Entries of the shop portal sidebar, in the order shown to the shop manager.
// "end" makes a link active only on its exact address; "unreadBadge" marks the link that shows the number of unread notifications.
export const SHOP_NAV_LINKS = [
  { label: 'Today', to: SHOP_ROUTES.HOME, icon: MdGridView, end: true },
  { label: 'Orders', to: SHOP_ROUTES.ORDERS, icon: MdReceiptLong },
  { label: 'Products', to: SHOP_ROUTES.PRODUCTS, icon: MdInventory2 },
  { label: 'Categories', to: SHOP_ROUTES.CATEGORIES, icon: MdCategory },
  { label: 'Promo codes', to: SHOP_ROUTES.PROMOS, icon: MdLocalOffer },
  { label: 'Notifications', to: SHOP_ROUTES.NOTIFICATIONS, icon: MdNotificationsNone, unreadBadge: true },
  { label: 'Profile & Security', to: SHOP_ROUTES.ACCOUNT, icon: MdPersonOutline },
];
