// Import the HTTP helper.
import { apiGet } from './httpClient';

// Load the active articles of the website collection in display order; the list items carry no body text.
export function getArticles({ signal } = {}) {
  // Read the public articles collection.
  return apiGet('/public/collections/articles/', { signal });
}

// Load one active article, including its body text, by the slug taken from the article list.
export function getArticleBySlug(slug, { signal } = {}) {
  // Encode the slug so special characters can never change the meaning of the address.
  return apiGet(`/public/collections/articles/${encodeURIComponent(slug)}/`, { signal });
}
