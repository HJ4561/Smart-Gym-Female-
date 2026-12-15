// Import the helper that reads translated backend texts.
import { pickLocalizedText } from './pickLocalizedText';
// Import the category names that the cards and the filter chips use.
import { articleCategoryLabels } from '../data/insights';

// Pattern of a date written as year, month and day, which is the format the backend uses for publishing dates.
const ISO_DAY_PATTERN = /^\d{4}-\d{2}-\d{2}/;

// Turn a category slug into a readable label: the known name when there is one, otherwise the slug with a capital first letter.
function toCategoryLabel(slug) {
  // Without a slug the article has no category.
  if (!slug) return undefined;
  // Prefer the label that matches the filter chips of the design.
  return articleCategoryLabels[slug] ?? `${slug.charAt(0).toUpperCase()}${slug.slice(1)}`;
}

// Read the publishing day from the article data, or return undefined when it is missing or not a valid day.
function toPublishedDay(value) {
  // Only strings that start with a full day (year, month, day) can be formatted for display.
  return typeof value === 'string' && ISO_DAY_PATTERN.test(value) ? value.slice(0, 10) : undefined;
}

// Read the reading time in minutes, or return undefined when it is missing or not a positive number.
function toReadMinutes(value) {
  // Convert numbers and numeric strings alike.
  const minutes = Number(value);
  // Zero, negative and non numeric values carry no useful information.
  return Number.isFinite(minutes) && minutes > 0 ? minutes : undefined;
}

// Convert a collection item returned by the API into the shape the article card renders.
export function toArticleCardModel(item) {
  // The translatable fields and the extra details live inside the data object of the item.
  const data = item?.data ?? {};
  // Read the category slug once so it can be turned into a label.
  const categorySlug = typeof data.category === 'string' ? data.category.trim() : '';
  // Read the title once because it also serves as the image description.
  const title = pickLocalizedText(data.title);
  return {
    // Identifier of the article, used as the key of the card.
    id: item?.id,
    // Slug used in the address of the article page.
    slug: typeof item?.slug === 'string' ? item.slug : '',
    // Headline of the article.
    title,
    // Short summary shown on the card.
    excerpt: pickLocalizedText(data.excerpt),
    // Readable category name, or undefined when the article has none.
    category: toCategoryLabel(categorySlug),
    // Absolute address of the cover image; undefined makes the card show its placeholder.
    image: typeof item?.image_url === 'string' && item.image_url ? item.image_url : undefined,
    // Image description for assistive technology.
    alt: title,
    // Publishing day, or undefined when the backend did not send a valid one.
    date: toPublishedDay(data.published),
    // Reading time in minutes, or undefined when the backend did not send one.
    readTime: toReadMinutes(data.read_minutes),
  };
}

// Split the body text into paragraphs: parts are separated by blank lines, trimmed, and empty parts are dropped.
function toParagraphs(text) {
  // Normalise line endings so blank lines are recognised on every platform.
  return text
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

// Convert a collection item returned by the API into the shape the article page renders.
export function toArticleDetailModel(item) {
  // Start from everything the card shows.
  const card = toArticleCardModel(item);
  return {
    ...card,
    // Name of the author; empty when the backend has none.
    author: typeof item?.data?.author === 'string' ? item.data.author.trim() : '',
    // Body text as a list of plain text paragraphs.
    body: toParagraphs(pickLocalizedText(item?.data?.body)),
  };
}
