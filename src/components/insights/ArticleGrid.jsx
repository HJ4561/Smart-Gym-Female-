// Import icons.
import { MdExpandMore } from "react-icons/md";
// Import shared pieces.
import Container from "../ui/Container";
import Button from "../ui/Button";
import Reveal from "../ui/Reveal";
import AsyncState from "../ui/AsyncState";
// Import the sections that make up the grid.
import ArticleToolbar from "./ArticleToolbar";
import ArticleCard from "./ArticleCard";
// Import data.
import { insightsGrid } from "../../data/insights";
import { t as tr } from '../../i18n/translate';

// Section with the heading, the toolbar directly above the cards, the article cards and a "Load more" button.
export default function ArticleGrid({ filters, loading = false }) {
  // Render the heading row, the toolbar, the cards or an empty message, and the load more action.
  return (
    <section
      data-guide="articles"
      aria-labelledby="guides-title"
      className="bg-alabaster py-8 md:py-10"
    >
      <Container>
        {/* Section heading with a live result counter. */}
        <div className="mb-2.5 flex flex-wrap items-end justify-between gap-2">
          <Reveal from="left">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
              {insightsGrid.gridTag}
            </p>
            <h2
              id="guides-title"
              className="text-xl font-extrabold tracking-tight sm:text-2xl"
            >
              {insightsGrid.gridTitle}
            </h2>
          </Reveal>
          <Reveal
            as="p"
            from="right"
            delay={0.1}
            aria-live="polite"
            className="text-[11px] text-muted"
          >
            {tr(`Showing ${filters.shown} of ${filters.total} articles`)}
          </Reveal>
        </div>

        {/* Category chips, search field and sort selector placed right above the cards. */}
        <ArticleToolbar filters={filters} />

        {/* Show a loader while the articles are loading, a message when nothing matches, otherwise the grid of cards. */}
        {loading ? (
          <AsyncState loading loadingLabel={insightsGrid.loading} />
        ) : filters.items.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-center text-xs text-muted shadow-card">
            {insightsGrid.emptyMessage}
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filters.items.map((article, index) => (
              <Reveal
                key={article.id}
                from="gather"
                delay={(index % 3) * 0.12}
                className="grid"
              >
                <ArticleCard article={article} />
              </Reveal>
            ))}
          </div>
        )}

        {/* Reveal more articles when some are still hidden. */}
        {filters.hasMore && (
          <div className="mt-6 flex justify-center">
            <Button
              variant="dark"
              size="sm"
              onClick={filters.loadMore}
              icon={<MdExpandMore aria-hidden="true" />}
            >
              {tr("Load More Articles")}
            </Button>
          </div>
        )}
      </Container>
    </section>
  );
}
