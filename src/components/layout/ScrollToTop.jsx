// Import React effect hook.
import { useEffect } from 'react';
// Import the hook that exposes the current location.
import { useLocation } from 'react-router-dom';
// Import the hash scrolling helper.
import { scrollToHash } from '../../utils/scrollToHash';

// Reset the scroll position on every route change, or jump to the requested section anchor.
export default function ScrollToTop() {
  // Read the current path and hash from the router.
  const { pathname, hash } = useLocation();

  // Run whenever the visitor navigates to a new page or anchor.
  useEffect(() => {
    // Scroll to the named section when the URL contains a hash.
    if (hash) {
      scrollToHash(hash);
      return;
    }
    // Otherwise jump instantly to the top of the new page.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);

  // This component renders no visible markup.
  return null;
}
