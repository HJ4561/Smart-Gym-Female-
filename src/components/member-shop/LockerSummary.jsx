// Import the texts and the amount formatter.
import { shopText } from '../../data/member/shop';
import { formatShopAmount } from '../../utils/buildShopModel';

// Card in the header that shows how many items are in the cart and opens or closes the cart panel.
export default function LockerSummary({ count, subtotal, status, open, onToggle }) {
  // Read the texts and icons of the card.
  const { icon: Icon, title, itemSingular, itemPlural, emptyLabel, unavailableLabel, viewLabel, hideLabel, viewIcon: ViewIcon } = shopText.locker;
  // Choose the line below the title: unavailable, empty or the item count with the subtotal.
  const summary = status === 'error' ? unavailableLabel : count === 0 ? emptyLabel : `${count} ${count === 1 ? itemSingular : itemPlural} · ${formatShopAmount(subtotal)}`;

  // Render the icon, the summary and the toggle button.
  return (
    <div className="flex items-center gap-2.5 rounded-2xl bg-white px-3 py-2 shadow-card">
      <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-gold-soft text-lg text-gold-dark">
        <Icon />
      </span>
      <p className="min-w-0">
        <span className="block text-xs font-extrabold">{title}</span>
        <span className="block text-[10px] text-muted">{summary}</span>
      </p>
      <button type="button" onClick={onToggle} aria-expanded={open} aria-controls="locker-cart" className="ml-1 inline-flex items-center gap-1 text-[11px] font-bold text-gold-deep hover:underline">
        {open ? hideLabel : viewLabel}
        <ViewIcon aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  );
}
