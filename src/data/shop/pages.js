// Import the icons of the catalogue tabs and the route constants.
import { MdReceiptLong } from 'react-icons/md';
import { SHOP_ROUTES } from '../../constants/routes';

// Texts of the shop portal pages that reuse the lists of the admin area.
export const shopPagesText = {
  // Header of the orders page; the shop manager moves orders along but never refunds them.
  orders: {
    title: 'Shop orders',
    highlight: 'orders',
    description: 'Prepare and hand over paid orders. Members are notified at each step. Refunds are made by an admin.',
  },
  // Header of the catalogue pages (products, categories and promo codes).
  catalogue: {
    title: 'Catalogue',
    highlight: 'Catalogue',
    description: 'New products, price changes and promo codes go to an admin first; members keep seeing the current version until it is approved. Stock counts change straight away.',
    ordersLabel: 'Shop orders',
    ordersIcon: MdReceiptLong,
    ordersTo: SHOP_ROUTES.ORDERS,
  },
  // Header of the account page.
  account: {
    title: 'Profile & Security',
    highlight: 'Security',
    description: 'Your name and role are set by an admin. Ask them to change anything here.',
  },
};

// Labels of the "You" card of the account page.
export const shopAccountText = {
  title: 'You',
  labels: { name: 'Name', email: 'Email', phone: 'Phone', role: 'Role' },
  roleValue: 'Shop manager',
  noValue: 'Not set',
  note: 'Your name and contact details are managed by an admin.',
};

// Sentences under the title of the catalogue forms in the shop portal; they explain that a change goes to an administrator first.
export const shopApprovalNotes = {
  product: {
    add: 'Shown to members once an admin approves it.',
    edit: 'Price and detail changes go to an admin first; stock counts change straight away.',
  },
  category: {
    add: 'Shown to members once an admin approves it.',
    edit: 'Changes go to an admin first; members keep seeing the current version.',
  },
  promo: {
    add: 'Members can use the code once an admin approves it.',
    edit: 'Changes go to an admin first; members keep seeing the current version.',
  },
};
