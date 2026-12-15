// Import shared pieces.
import Button from "../ui/Button";
import FilterToolbar from "../ui/FilterToolbar";
// Import texts and helpers.
import { adminShopProductsText } from "../../data/admin/shopProducts";
import { chipOptions } from "../../utils/filterOptions";

// Search, the status and category filters and the button that adds a product.
// The content given as "leading", such as the tabs of the page, shares the row with them.
export default function ProductFilters({ shop, leading }) {
  // Read the texts and icons of the toolbar.
  const { filters, filterName, search, add, categoryFilter } =
    adminShopProductsText;
  const { icon: AddIcon } = add;
  // Options of the category filter: all categories first, then the categories of the backend; a hidden one is marked.
  const categoryOptions = [
    { value: "", label: categoryFilter.allLabel },
    ...shop.categories.map((item) => ({
      value: String(item.id),
      label: item.active
        ? item.name
        : `${item.name} ${categoryFilter.hiddenSuffix}`,
    })),
  ];

  // Render the toolbar; the add button sits on the right.
  return (
    <FilterToolbar
      leading={leading}
      search={{
        value: shop.query,
        onChange: shop.setQuery,
        placeholder: search.placeholder,
        label: search.label,
      }}
      filters={[
        {
          id: "status",
          label: filterName,
          value: shop.chip,
          onChange: shop.setChip,
          options: chipOptions(filters),
        },
        {
          id: "category",
          label: categoryFilter.name,
          value: shop.category,
          onChange: shop.setCategory,
          options: categoryOptions,
        },
      ]}
      actions={
        <Button
          type="button"
          size="sm"
          onClick={shop.openAdd}
          icon={<AddIcon aria-hidden="true" className="size-4" />}
          className="uppercase tracking-wide"
        >
          {add.label}
        </Button>
      }
    />
  );
}
