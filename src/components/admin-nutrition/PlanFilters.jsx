// Import shared pieces.
import FilterToolbar from "../ui/FilterToolbar";
// Import texts and helpers.
import { adminNutritionText } from "../../data/admin/nutrition";
import { chipOptions } from "../../utils/filterOptions";

// Search and status filter of the plan list; both are sent to the server.
// The content given as "leading", such as the tabs of the page, shares the row with the search and the filters button.
export default function PlanFilters({ queue, leading }) {
  // Read the texts of the toolbar.
  const { filters, filterName, search } = adminNutritionText;

  // Render the toolbar.
  return (
    <FilterToolbar
      leading={leading}
      search={{
        value: queue.query,
        onChange: queue.setQuery,
        placeholder: search.placeholder,
        label: search.label,
      }}
      filters={[
        {
          id: "status",
          label: filterName,
          value: queue.chip,
          onChange: queue.setChip,
          options: chipOptions(filters),
        },
      ]}
    />
  );
}
