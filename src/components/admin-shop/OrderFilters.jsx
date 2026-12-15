// Import shared pieces.
import FilterToolbar from '../ui/FilterToolbar';
// Import texts and helpers.
import { adminShopOrdersText } from '../../data/admin/shopOrders';
import { chipOptions } from '../../utils/filterOptions';

// Search with the status filter (with its numbers) and the period filter.
export default function OrderFilters({ shop }) {
  // Read the texts and options of the toolbar.
  const { filterName, search, periods, periodFilter, defaultPeriod } = adminShopOrdersText;

  // Render the toolbar.
  return (
    <FilterToolbar
      search={{ value: shop.query, onChange: shop.setQuery, placeholder: search.placeholder, label: search.label }}
      filters={[
        { id: 'status', label: filterName, value: shop.chip, onChange: shop.setChip, options: chipOptions(shop.filters, shop.counts) },
        { id: 'period', label: periodFilter.name, value: shop.period, onChange: shop.setPeriod, options: periods, defaultValue: defaultPeriod },
      ]}
    />
  );
}
