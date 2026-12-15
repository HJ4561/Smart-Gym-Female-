// Import the SEO helper and the page content.
import Seo from "../components/layout/Seo";
import NotFoundContent from "../components/not-found/NotFoundContent";

// Fallback page rendered for every unknown URL.
export default function NotFoundPage() {
  // Compose the page title and the content block.
  return (
    <>
      <Seo
        title="Page not found"
        description="The page you are looking for does not exist."
        noindex
      />
      <NotFoundContent />
    </>
  );
}
