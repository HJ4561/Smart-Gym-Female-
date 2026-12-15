// Import the shared toolbar and the reveal animation.
import FilterToolbar from "../ui/FilterToolbar";
import Reveal from "../ui/Reveal";
// Import the toolbar content.
import { insightsGrid } from "../../data/insights";
import { t as tr } from '../../i18n/translate';

// Search, category filter and sort order shown directly above the article cards.
export default function ArticleToolbar({ filters }) {
  // Category options: one that clears the filter and shows the total number of articles, then one per article category.
  const categoryOptions = [
    { value: "all", label: tr(`All Articles (${filters.counts.all})`) },
    ...insightsGrid.categories.map((name) => ({ value: name, label: name })),
  ];

  // Render the toolbar; the category filter appears only when the articles have categories and the sort only when they have dates.
  return (
    <Reveal from="up" distance={30} duration={0.6} className="mb-2">
      <FilterToolbar
        look="member"
        search={{
          value: filters.query,
          onChange: filters.setQuery,
          placeholder: insightsGrid.searchPlaceholder,
          label: insightsGrid.searchLabel,
        }}
        filters={[
          ...(filters.hasCategories
            ? [
                {
                  id: "category",
                  label: insightsGrid.categoryName,
                  value: filters.category,
                  onChange: filters.setCategory,
                  options: categoryOptions,
                },
              ]
            : []),
          ...(filters.hasDates
            ? [
                {
                  id: "sort",
                  label: insightsGrid.sortName,
                  value: filters.sort,
                  onChange: filters.setSort,
                  options: insightsGrid.sortOptions,
                },
              ]
            : []),
        ]}
      />
    </Reveal>
  );
}
