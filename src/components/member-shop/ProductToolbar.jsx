// Import shared pieces.
import Reveal from '../ui/Reveal';
import FilterToolbar from '../ui/FilterToolbar';
// Import the texts and helpers.
import { shopText } from '../../data/member/shop';
import { chipOptions } from '../../utils/filterOptions';

// Search, category, featured, availability and sort controls above the products; the categories come from the loaded products.
export default function ProductToolbar({ chips, category, onCategoryChange, featured, onFeaturedChange, availability, onAvailabilityChange, sort, onSortChange, query, onQueryChange }) {
  // Read the texts of the toolbar.
  const { categoryName, featuredName, featuredOptions, availabilityName, availabilityOptions, sortName, sortOptions, searchPlaceholder, searchLabel } = shopText;

  // Render the toolbar.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <FilterToolbar
        look="member"
        search={{ value: query, onChange: onQueryChange, placeholder: searchPlaceholder, label: searchLabel }}
        filters={[
          { id: 'category', label: categoryName, value: category, onChange: onCategoryChange, options: chipOptions(chips) },
          { id: 'featured', label: featuredName, value: featured, onChange: onFeaturedChange, options: featuredOptions },
          { id: 'availability', label: availabilityName, value: availability, onChange: onAvailabilityChange, options: availabilityOptions },
          { id: 'sort', label: sortName, value: sort, onChange: onSortChange, options: sortOptions },
        ]}
      />
    </Reveal>
  );
}
