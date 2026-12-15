// Import the generic loader, the API call and the converter.
import { useApiResource } from './useApiResource';
import { getArticleBySlug } from '../api/articles.api';
import { toArticleDetailModel } from '../utils/articleModel';

// Fetcher defined once at module level so the loader does not restart on every render; it returns the article already converted for the page.
async function fetchArticle({ slug, signal }) {
  // Load the article from the API.
  const item = await getArticleBySlug(slug, { signal });
  // Convert it into the model the article page renders; failures of the request pass through unchanged.
  return toArticleDetailModel(item);
}

// Load one article by its slug; the request runs again when the visitor opens another article.
export function useArticle(slug) {
  return useApiResource(fetchArticle, { slug });
}
