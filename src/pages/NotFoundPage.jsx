// Import the SEO helper and the page content.
import Seo from "../components/layout/Seo";
import NotFoundContent from "../components/not-found/NotFoundContent";
import { t as tr } from '../i18n/translate';

// Fallback page rendered for every unknown URL.
export default function NotFoundPage() {
  // Compose the page title and the content block.
  return (
    <>
      <Seo
        title={tr("Page not found")}
        description={tr("The page you are looking for does not exist.")}
        noindex
      />
      <NotFoundContent />
    </>
  );
}
