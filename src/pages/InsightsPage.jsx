// Import the SEO helper.
import Seo from "../components/layout/Seo";
// Import shared building blocks.
import PageHero from "../components/shared/PageHero";
import CTABanner from "../components/shared/CTABanner";
import Button from "../components/ui/Button";
import { MdChat } from "react-icons/md";
// Import the insights page section.
import ArticleGrid from "../components/insights/ArticleGrid";
// Import the filtering hook, data and configuration.
import { useArticleFeed } from "../hooks/useArticleFeed";
import { useArticleFilters } from "../hooks/useArticleFilters";
import { insightsHero, insightsCta } from "../data/insights";
import { siteConfig } from "../config/siteConfig";
import { t as tr } from '../i18n/translate';

// Insights page: the hook owns the filter state and passes it to the grid section.
export default function InsightsPage() {
  // Load the articles to show: published articles from the API, or the curated list as a fallback.
  const { articles, loading } = useArticleFeed();
  // Create the shared filter state used by the toolbar and the cards.
  const filters = useArticleFilters(articles);
  // Render the sections in the order defined by the design.
  return (
    <>
      <Seo
        title={tr("Insights")}
        description={tr("Evidence-based training science, nutrition, recovery and women's health articles from SMARTGYM's female specialists.")}
      />
      {/* Hero shared with every other inner page. */}
      <PageHero
        tag={insightsHero.tag}
        tagIcon={insightsHero.tagIcon}
        title={insightsHero.title}
        highlight={insightsHero.highlight}
        description={insightsHero.description}
        pills={insightsHero.pills}
        image={insightsHero.image}
        imageAlt={insightsHero.imageAlt}
      >
        {/* Library status card floating over the photograph. */}
        <div className="absolute bottom-3 left-3 rounded-full bg-charcoal/80 px-3 py-1.5 text-[11px] backdrop-blur">
          <span className="font-bold text-gold">
            {insightsHero.overlayTitle}
          </span>
          <span className="ml-1.5 text-white/70">
            {insightsHero.overlayCaption}
          </span>
        </div>
      </PageHero>
      {/* Toolbar with the filters and the article cards below it. */}
      <ArticleGrid filters={filters} loading={loading} />
      <CTABanner
        variant="dark"
        tag={insightsCta.tag}
        title={insightsCta.title}
        highlight={insightsCta.highlight}
        description={insightsCta.description}
      >
        <Button
          href={siteConfig.whatsappUrl}
          variant="outline"
          icon={<MdChat aria-hidden="true" />}
        >
          {insightsCta.secondaryLabel}
        </Button>
      </CTABanner>
    </>
  );
}
