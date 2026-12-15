// Import the generic loader, the API call and the converter.
import { useApiResource } from './useApiResource';
import { getArticles } from '../api/articles.api';
import { toArticleCardModel } from '../utils/articleModel';
// Import the curated articles used while the backend has nothing published.
import { articles as curatedArticles } from '../data/insights';

// Provide the articles of the insights page: the published articles from the API, or the curated list when none are published or the request fails.
export function useArticleFeed() {
  // Load the published articles.
  const { data, loading, error, reload } = useApiResource(getArticles);
  // Convert the API articles once they have arrived.
  const liveArticles = data?.length ? data.map(toArticleCardModel) : null;

  return {
    // An empty list is returned while loading so the page never flashes the curated articles first.
    articles: loading ? [] : (liveArticles ?? curatedArticles),
    // True when the list comes from the API.
    isLive: Boolean(liveArticles),
    loading,
    error,
    reload,
  };
}
