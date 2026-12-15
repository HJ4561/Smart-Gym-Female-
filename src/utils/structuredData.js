// Import the shared brand configuration.
import { siteConfig } from "../config/siteConfig";

// Build the absolute address of a path of the site, for example "/membership" becomes "https://smartgym.pk/membership".
export const absoluteUrl = (path = "/") =>
  `${siteConfig.siteUrl}${path === "/" ? "/" : path}`;

// Build the breadcrumb trail that Google shows under the page title in the search results.
// Every item has a visible name and a path; the last item is the current page.
export function breadcrumbSchema(items) {
  // Describe the trail as an ordered list.
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

// Build the FAQ block that lets Google show the questions and answers in the search results.
// Only plain-text answers are used, because the markup must match the text that visitors can read on the page.
export function faqSchema(items = []) {
  // Keep the entries that have a question and a text answer.
  const entries = items.filter(
    (item) =>
      typeof item.question === "string" && typeof item.answer === "string",
  );
  // Nothing to describe when no entry qualifies.
  if (entries.length === 0) return null;
  return {
    "@type": "FAQPage",
    mainEntity: entries.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
