// The language of the site: "en" (default) or "ar". It is kept in this browser and the page reloads when it
// changes, so every text — including the ones read once when a module loads — comes out in the new language.
const KEY = 'sg-lang';

function readLang() {
  // A link with ?lang=ar or ?lang=en sets the language (and remembers it), e.g. for sharing an Arabic page.
  try {
    const asked = new URLSearchParams(window.location.search).get('lang');
    if (asked === 'ar' || asked === 'en') {
      window.localStorage.setItem(KEY, asked);
      return asked;
    }
  } catch {
    /* no query or storage: fall through */
  }
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved === 'ar' || saved === 'en') return saved;
  } catch {
    /* storage blocked: fall back to English */
  }
  return 'en';
}

export const lang = readLang();
export const isAr = lang === 'ar';
// Locale for dates and numbers (Latin digits, as the gym's receipts use).
export const locale = isAr ? 'ar-SA-u-nu-latn' : 'en-GB';

export function setLang(next) {
  if (next !== 'ar' && next !== 'en') return;
  try {
    window.localStorage.setItem(KEY, next);
  } catch {
    /* storage blocked: the switch lasts until the reload */
  }
  window.location.reload();
}
