// Import the hook that runs after rendering and the hook that exposes the current page address.
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
// Import the shared brand configuration and the helpers that build the structured data.
import { siteConfig } from "../../config/siteConfig";
import {
  absoluteUrl,
  breadcrumbSchema,
  faqSchema,
} from "../../utils/structuredData";

// Identifier of the script tag that carries the structured data of the current page.
const JSON_LD_ID = "page-json-ld";
// Default browser tab title of the home page.
const DEFAULT_TITLE = `${siteConfig.brandName} | Women-Only Fitness Sanctuary`;

// Normalise a pathname so "/Membership/" and "/membership" share one canonical address.
const toCanonicalPath = (pathname) =>
  (pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname).toLowerCase();

// Create or update one meta tag in the document head; the static tags of index.html are reused, so no tag is ever duplicated.
function setMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

// Create, update or remove the canonical link of the page.
function setCanonical(href) {
  let element = document.head.querySelector('link[rel="canonical"]');
  // A page that must not be indexed has no canonical address.
  if (!href) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
}

// Create, update or remove the structured data script of the page.
function setJsonLd(text) {
  let element = document.getElementById(JSON_LD_ID);
  if (!text) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement("script");
    element.id = JSON_LD_ID;
    element.type = "application/ld+json";
    document.head.appendChild(element);
  }
  element.textContent = text;
}

// Declare everything search engines and social apps read about a page: title, description, canonical address, robots rule,
// Open Graph and X (Twitter) preview tags, breadcrumbs and, when questions are passed, the FAQ markup.
// The page address comes from the router, so pages only pass the text. The component renders nothing and writes into the document head.
export default function Seo({
  // Page name shown before the brand name in the tab and in the search results; empty on the home page.
  title,
  // Summary of the page shown in the search results (aim for 120 to 160 characters).
  description = siteConfig.description,
  // Preview image of the page as a path inside the public folder.
  image = siteConfig.ogImage,
  // True for pages that must stay out of the search results, such as the 404 page.
  noindex = false,
  // Questions and answers of the page, as a list of { question, answer }.
  faq,
}) {
  // Read the current address from the router.
  const { pathname } = useLocation();
  const path = toCanonicalPath(pathname);
  // Build the full browser tab title.
  const fullTitle = title
    ? `${title} | ${siteConfig.brandName}`
    : DEFAULT_TITLE;
  // Build the structured data of the page once as text, so the effect runs again only when the content really changes.
  const graph = [];
  if (!noindex && title && path !== "/") {
    graph.push(
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: title, path },
      ]),
    );
  }
  const faqBlock = noindex ? null : faqSchema(faq);
  if (faqBlock) graph.push(faqBlock);
  const jsonLd = graph.length
    ? JSON.stringify({ "@context": "https://schema.org", "@graph": graph })
    : "";

  // Write the tags into the head after every page change.
  useEffect(() => {
    const url = absoluteUrl(path);
    const imageUrl = image.startsWith("http")
      ? image
      : `${siteConfig.siteUrl}${image}`;
    document.title = fullTitle;
    setMeta("name", "description", description);
    setMeta(
      "name",
      "robots",
      noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large",
    );
    setCanonical(noindex ? null : url);
    // Open Graph tags control the preview card on WhatsApp, Facebook and LinkedIn.
    setMeta("property", "og:type", "website");
    setMeta("property", "og:site_name", siteConfig.brandName);
    setMeta("property", "og:locale", siteConfig.locale);
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", imageUrl);
    setMeta("property", "og:image:alt", siteConfig.ogImageAlt);
    // Twitter card tags control the preview card on X.
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", imageUrl);
    setJsonLd(jsonLd);
  }, [fullTitle, description, image, noindex, path, jsonLd]);

  // The tags live in the head, so nothing is drawn inside the page.
  return null;
}
