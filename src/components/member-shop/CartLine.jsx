// Import the texts and the amount formatter.
import { shopText } from '../../data/member/shop';
import { formatShopAmount } from '../../utils/buildShopModel';

// Shared look of the small round quantity buttons.
const stepClass = 'grid size-6 place-items-center rounded-full bg-alabaster text-sm hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50';

// One line of the cart: name, unit price, quantity stepper, line total and the remove button.
export default function CartLine({ line, busy, onIncrease, onDecrease, onRemove }) {
  // Read the texts and icons of the line.
  const { unitSuffix, increaseIcon: IncreaseIcon, decreaseIcon: DecreaseIcon, removeIcon: RemoveIcon, increaseLabel, decreaseLabel, removeLabel } = shopText.cart;
  const { product } = line;

  // Render the line.
  return (
    <li className="flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-xl bg-alabaster p-2.5 text-[11px]">
      <span className="min-w-0 flex-1 basis-28">
        <span className="block truncate text-xs font-bold">{product.name}</span>
        <span className="text-muted">
          {formatShopAmount(product.price)} {unitSuffix}
        </span>
      </span>
      <span className="flex items-center gap-1.5">
        <button type="button" onClick={() => onDecrease(line)} disabled={busy} aria-label={`${decreaseLabel} ${product.name}`} className={stepClass}>
          <DecreaseIcon aria-hidden="true" />
        </button>
        <span aria-live="polite" className="w-4 text-center font-bold">
          {line.quantity}
        </span>
        <button type="button" onClick={() => onIncrease(line)} disabled={busy} aria-label={`${increaseLabel} ${product.name}`} className={stepClass}>
          <IncreaseIcon aria-hidden="true" />
        </button>
      </span>
      <span className="w-20 text-right font-bold">{formatShopAmount(line.lineTotal)}</span>
      <button type="button" onClick={() => onRemove(line)} disabled={busy} aria-label={`${removeLabel} ${product.name}`} className="grid size-6 place-items-center rounded-full text-muted hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50">
        <RemoveIcon aria-hidden="true" />
      </button>
    </li>
  );
}
