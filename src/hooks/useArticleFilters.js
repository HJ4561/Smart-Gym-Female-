// Import React helpers.
import { useMemo, useState } from "react";

// Number of articles revealed initially and with every "Load more" click.
const PAGE_SIZE = 6;
const STEP = 3;

// Encapsulate filtering, searching, sorting and pagination of an articles list.
export function useArticleFilters(articles) {
  // Track the user's choices.
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [visible, setVisible] = useState(PAGE_SIZE);

  // Category chips and the date sort only make sense when the articles carry that data.
  const hasCategories = articles.some((item) => item.category);
  const hasDates = articles.some((item) => item.date);

  // Reset pagination whenever a filter changes so results start from the top.
  const withReset = (setter) => (value) => {
    setter(value);
    setVisible(PAGE_SIZE);
  };

  // Count articles per category so chips can display totals.
  const counts = useMemo(() => {
    const result = { all: articles.length };
    articles.forEach((item) => {
      if (item.category) result[item.category] = (result[item.category] ?? 0) + 1;
    });
    return result;
  }, [articles]);

  // Apply category, search and sort to produce the matching list.
  const matches = useMemo(() => {
    const text = query.trim().toLowerCase();
    return articles
      .filter(
        (item) =>
          (category === "all" || item.category === category) &&
          `${item.title} ${item.excerpt} ${item.category ?? ""}`
            .toLowerCase()
            .includes(text),
      )
      .sort((a, b) => {
        // Keep the order of the backend when the articles have no date.
        if (!a.date || !b.date) return 0;
        return sort === "newest"
          ? b.date.localeCompare(a.date)
          : a.date.localeCompare(b.date);
      });
  }, [articles, category, query, sort]);

  // Expose the state and actions needed by the page.
  return {
    category,
    query,
    sort,
    counts,
    hasCategories,
    hasDates,
    items: matches.slice(0, visible),
    total: matches.length,
    shown: Math.min(visible, matches.length),
    hasMore: matches.length > visible,
    setCategory: withReset(setCategory),
    setQuery: withReset(setQuery),
    setSort: withReset(setSort),
    loadMore: () => setVisible((value) => value + STEP),
  };
}
