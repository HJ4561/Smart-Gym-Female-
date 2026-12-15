// Import the router hook that reads the slug from the address.
import { useParams } from "react-router-dom";
// Import the SEO helper and shared pieces.
import Seo from "../components/layout/Seo";
import Container from "../components/ui/Container";
import AsyncState from "../components/ui/AsyncState";
import ArticleDetail from "../components/insights/ArticleDetail";
import NotFoundContent from "../components/not-found/NotFoundContent";
// Import the data hook and the page texts.
import { useArticle } from "../hooks/useArticle";
import { articleDetail } from "../data/insights";
import { t as tr } from '../i18n/translate';

// Article page: loads one article by its slug and assembles the reading layout.
export default function ArticlePage() {
  // Read the slug of the requested article from the address.
  const { slug } = useParams();
  // Load the article from the API.
  const { data: article, loading, error, reload } = useArticle(slug);

  // An unknown slug is a missing page, so show the 404 content instead of an error box.
  if (error?.status === 404) {
    return (
      <>
        <Seo title={tr("Article not found")} noindex />
        <NotFoundContent />
      </>
    );
  }

  // Show the loader, the error box or the article.
  return (
    <>
      <Seo
        title={article?.title ?? articleDetail.seoFallbackTitle}
        description={article?.excerpt}
        noindex={!article}
      />
      {article ? (
        <ArticleDetail article={article} />
      ) : (
        <section aria-label={tr("Article")} className="py-10">
          <Container className="max-w-3xl">
            <AsyncState
              loading={loading}
              error={error}
              onRetry={reload}
              loadingLabel={articleDetail.loading}
              errorMessage={articleDetail.error}
            />
          </Container>
        </section>
      )}
    </>
  );
}
