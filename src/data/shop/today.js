// Import the icons of the home page.
import { MdInventory, MdHourglassTop, MdTrendingDown, MdRemoveShoppingCart, MdStorefront, MdReceiptLong, MdPayments, MdInventory2, MdLocalOffer, MdRefresh } from 'react-icons/md';
// Import the route constants.
import { SHOP_ROUTES } from '../../constants/routes';

// Texts, icons and options of the home page of the shop portal.
export const shopTodayText = {
  // Currency shown in front of the sales figure.
  currency: 'SAR',
  // Header of the page.
  header: {
    title: 'Shop today',
    highlight: 'today',
    description: 'Prepare and hand over orders, keep stock right, and add products. New products and price changes go live once an admin approves them.',
    refreshLabel: 'Refresh',
    refreshIcon: MdRefresh,
  },
  // Messages of the loading and error states.
  loadingLabel: 'Loading the shop...',
  errorMessage: 'We could not load the figures of the shop right now.',
  // Counter tiles; "key" names the figure of the statistics model, "to" the page that opens from the tile and "money" marks the figure that is an amount.
  counters: {
    label: 'Figures of the shop',
    items: [
      { key: 'toPrepare', label: 'Orders to prepare', icon: MdInventory, to: SHOP_ROUTES.ORDERS, tone: 'warning' },
      { key: 'waiting', label: 'Waiting for approval', icon: MdHourglassTop, to: SHOP_ROUTES.PRODUCTS, tone: 'warning' },
      { key: 'low', label: 'Low stock', icon: MdTrendingDown, to: SHOP_ROUTES.PRODUCTS, tone: 'warning' },
      { key: 'out', label: 'Out of stock', icon: MdRemoveShoppingCart, to: SHOP_ROUTES.PRODUCTS, tone: 'danger' },
      { key: 'onSale', label: 'Products on sale', icon: MdStorefront, to: SHOP_ROUTES.PRODUCTS },
      { key: 'orders', label: 'Orders, 30 days', icon: MdReceiptLong, to: SHOP_ROUTES.ORDERS },
      { key: 'sales', label: 'Sales, 30 days', icon: MdPayments, to: SHOP_ROUTES.ORDERS, money: true },
    ],
  },
  // Shortcut cards.
  links: {
    title: 'Your shop',
    items: [
      { label: 'Orders', description: 'Prepare orders and hand them over.', icon: MdReceiptLong, to: SHOP_ROUTES.ORDERS },
      { label: 'Products', description: 'Add products, change prices and keep the stock right.', icon: MdInventory2, to: SHOP_ROUTES.PRODUCTS },
      { label: 'Promo codes', description: 'Create discount codes for the members.', icon: MdLocalOffer, to: SHOP_ROUTES.PROMOS },
    ],
  },
};
