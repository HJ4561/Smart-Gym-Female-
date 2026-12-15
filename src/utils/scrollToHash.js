// Scroll smoothly to the element whose id matches the given URL hash (for example "#schedule").
export function scrollToHash(hash, attempts = 12) {
  // Remove the leading "#" so the value can be used with getElementById.
  const id = hash.replace('#', '');
  // Look up the target element in the current document.
  const element = document.getElementById(id);
  // When the element exists, scroll it into view and stop.
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  // Lazy-loaded pages may not be rendered yet, so retry a limited number of times.
  if (attempts > 0) {
    window.setTimeout(() => scrollToHash(hash, attempts - 1), 100);
  }
}
