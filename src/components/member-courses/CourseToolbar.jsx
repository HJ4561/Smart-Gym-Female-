// Import shared pieces.
import Reveal from "../ui/Reveal";
import FilterToolbar from "../ui/FilterToolbar";
// Import the texts and helpers.
import { coursesText } from "../../data/member/courses";
import { chipOptions } from "../../utils/filterOptions";

// Toolbar of the marketplace: a search that also opens with Ctrl+K or Cmd+K, and the level, category and sort filters.
// The page title can be placed before the controls with "leading", and the information cards after them with "actions".
export default function CourseToolbar({
  leading,
  actions,
  level,
  onLevelChange,
  category,
  onCategoryChange,
  categories,
  featured,
  onFeaturedChange,
  sort,
  onSortChange,
  query,
  onQueryChange,
}) {
  // Read the texts of the toolbar.
  const {
    levels,
    levelLabel,
    categoryLabel,
    featuredLabel,
    featuredOptions,
    sortLabel,
    sortOptions,
    defaultSort,
    searchPlaceholder,
    searchLabel,
  } = coursesText;

  // Render the toolbar; the category filter is only useful when the courses have more than one category.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <FilterToolbar
        look="member"
        leading={leading}
        actions={actions}
        search={{
          value: query,
          onChange: onQueryChange,
          placeholder: searchPlaceholder,
          label: searchLabel,
          shortcut: true,
        }}
        filters={[
          {
            id: "level",
            label: levelLabel,
            value: level,
            onChange: onLevelChange,
            options: chipOptions(levels),
          },
          ...(categories.length > 1
            ? [
                {
                  id: "category",
                  label: categoryLabel,
                  value: category,
                  onChange: onCategoryChange,
                  options: chipOptions(categories),
                },
              ]
            : []),
          {
            id: "featured",
            label: featuredLabel,
            value: featured,
            onChange: onFeaturedChange,
            options: featuredOptions,
          },
          {
            id: "sort",
            label: sortLabel,
            value: sort,
            onChange: onSortChange,
            options: sortOptions,
            defaultValue: defaultSort,
          },
        ]}
      />
    </Reveal>
  );
}
