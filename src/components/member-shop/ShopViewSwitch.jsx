// Import shared pieces.
import FilterChip from '../ui/FilterChip';
// Import the texts.
import { shopText } from '../../data/member/shop';

// Two chips that switch between the shop and the orders of the member.
export default function ShopViewSwitch({ view, onChange }) {
  // Read the texts of the chips.
  const { groupLabel, shop, orders } = shopText.views;

  // Render both chips inside one labelled group.
  return (
    <div role="group" aria-label={groupLabel} className="flex gap-1">
      <FilterChip active={view === 'shop'} onClick={() => onChange('shop')} className="px-3 py-1 text-[11px]">
        {shop}
      </FilterChip>
      <FilterChip active={view === 'orders'} onClick={() => onChange('orders')} className="px-3 py-1 text-[11px]">
        {orders}
      </FilterChip>
    </div>
  );
}
