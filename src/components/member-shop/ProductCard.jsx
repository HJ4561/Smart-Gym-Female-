// Import shared pieces.
import SmartImage from '../ui/SmartImage';
import Button from '../ui/Button';
// Import texts and helpers.
import { shopText } from '../../data/member/shop';
import { formatShopAmount } from '../../utils/buildShopModel';

// One product: photo with its category and badge, name, short description, price lines and the add button.
export default function ProductCard({ product, inCart, disabled, onAdd }) {
  // Read the texts and the icon of the card.
  const { addLabel, addIcon: AddIcon, outOfStockLabel, inCartPrefix } = shopText.card;
  // A product that cannot be bought keeps its place but its button is disabled.
  const unavailable = !product.inStock;

  // Render the card.
  return (
    <article className="flex min-w-0 flex-col gap-2.5 rounded-2xl bg-white p-2.5 shadow-card transition-shadow hover:shadow-card-hover">
      <div className="relative aspect-square overflow-hidden rounded-xl">
        <SmartImage src={product.image} alt={product.name} />
        {product.categoryName && <span className="absolute left-2 top-2 max-w-[60%] truncate rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider shadow-card">{product.categoryName}</span>}
        {/* The "in cart" badge wins over the badge of the product. */}
        {inCart > 0 ? (
          <span className="absolute right-2 top-2 rounded-full bg-gold px-2 py-1 text-[9px] font-bold text-charcoal">
            {inCartPrefix} ×{inCart}
          </span>
        ) : (
          product.badge && <span className="absolute right-2 top-2 max-w-[40%] truncate rounded-full bg-gold px-2 py-1 text-[9px] font-bold text-charcoal">{product.badge}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 px-0.5">
        <h3 className="truncate text-xs font-extrabold sm:text-sm">{product.name}</h3>
        {product.description && <p className="line-clamp-2 text-[11px] leading-snug text-muted">{product.description}</p>}
      </div>
      <div className="flex flex-col gap-2 px-0.5 pb-0.5 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-1.5 text-xs font-extrabold sm:text-sm">
            <span>{formatShopAmount(product.price)}</span>
            {product.originalPrice !== null && <s className="text-[10px] font-semibold text-muted">{formatShopAmount(product.originalPrice)}</s>}
          </p>
          {product.priceNote && <p className="text-[10px] leading-tight text-muted">{product.priceNote}</p>}
        </div>
        <Button type="button" size="xs" onClick={() => onAdd(product.id)} disabled={disabled || unavailable} icon={<AddIcon aria-hidden="true" />}>
          {unavailable ? outOfStockLabel : addLabel}
        </Button>
      </div>
    </article>
  );
}
