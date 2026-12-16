// The public website's texts and images, editable by the admin (Admin → Site Content), as on the male site.
// Every text of the public text modules (src/data/*.js and the site settings) is a slot keyed by its place,
// e.g. "home.homeHero.title"; the backend sends the edited English and Arabic (GET /public/site-content/)
// and applySiteContent() puts them into the modules before the pages read them. Images work the same way:
// an uploaded image replaces the built-in one.
import { isAr } from './lang';
import { t } from './translate';

// Public text module → page code of Admin → Site Content (the first part of every key).
export const PAGE_OF = {
  home: 'home', facilities: 'fac', services: 'svc', membership: 'mem', insights: 'ins', contact: 'ct',
  join: 'en', footer: 'foot', navigation: 'nav', notFound: 'nf', ctaBanner: 'cta', siteConfig: 'site',
};

// Keys whose values are codes, links, colours or settings, never words on the screen.
const SKIP = new Set(['id', 'key', 'value', 'to', 'href', 'path', 'variant', 'tone', 'kind', 'type', 'className',
  'target', 'anchor', 'slug', 'query', 'code', 'mood', 'gesture', 'side', 'level', 'filter', 'icon', 'field',
  'brochureHref', 'mapUrl', 'email', 'phone', 'whatsapp', 'url', 'route', 'param', 'format', 'pattern', 'accept',
  'inputMode', 'autoComplete', 'method', 'purpose', 'status', 'category', 'sort', 'guide', 'mascot', 'embedUrl',
  'baseUrl', 'domain', 'siteUrl', 'locale', 'currencyCode', 'instagram', 'facebook', 'tiktok', 'snapchat', 'x']);
const CODE_KEYS = new Set(['defaultCycle', 'defaultDay', 'period', 'days', 'day', 'country', 'currency', 'cycle', 'plan', 'lang']);
const IMAGE_KEYS = new Set(['image', 'src', 'photo', 'poster', 'background', 'avatar', 'cover', 'logo']);
const IMAGE_FILE = /\.(webp|jpe?g|png|svg|avif|gif)$/i;

const isPlainObject = (v) => v !== null && typeof v === 'object' && (Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype);

/** Every editable slot of the given modules: [{key, page, kind: 'text'|'image', en, holder, prop}]. */
export function collectSlots(modulesByName) {
  const slots = [];
  const walk = (value, keyParts, page, seen) => {
    if (!isPlainObject(value) || seen.has(value)) return;
    seen.add(value);
    for (const prop of Object.keys(value)) {
      const item = value[prop];
      const parts = [...keyParts, prop];
      if (typeof item === 'string') {
        const text = item.trim();
        if (!text) continue;
        // Codes the pages compare against (day codes, periods, step names, the default cycle …) stay out of the
        // editor: a single lower-case word, a code-like key, or a layout setting.
        if (/^[a-z_]+$/.test(text) || CODE_KEYS.has(prop) || /Position$/.test(prop) || /OfApiField$/.test(keyParts[1] || '')) continue;
        if (IMAGE_KEYS.has(prop) && IMAGE_FILE.test(text)) {
          slots.push({ key: parts.join('.'), page, kind: 'image', en: item, holder: value, prop });
        } else if (!SKIP.has(prop) && !/class(name)?$/i.test(prop) && /[A-Za-z]{2}/.test(text)
          && !/^(https?:|\/|#|mailto:|tel:)/.test(text) && !/[a-z]+-\[/.test(text)) {
          slots.push({ key: parts.join('.'), page, kind: 'text', en: item, holder: value, prop });
        }
      } else if (isPlainObject(item)) {
        walk(item, parts, page, seen);
      }
    }
  };
  for (const [name, mod] of Object.entries(modulesByName)) {
    const page = PAGE_OF[name];
    if (!page) continue;
    for (const [exportName, value] of Object.entries(mod)) walk(value, [page, exportName], page, new WeakSet());
  }
  return slots.filter((s) => s.key.length <= 120);
}

const MODULES = {
  ...Object.fromEntries(Object.entries(import.meta.glob('../data/*.js', { eager: true }))
    .map(([file, mod]) => [file.split('/').pop().replace(/\.js$/, ''), mod])),
  siteConfig: import.meta.glob('../config/siteConfig.js', { eager: true })['../config/siteConfig.js'],
};

// Slots are found on the English texts, before any change, so the keys never depend on the language or on edits.
let SLOTS = null;
export function prepareSlots() {
  if (!SLOTS) SLOTS = collectSlots(MODULES);
  return SLOTS;
}

/** Put the admin's texts and images into the modules: the reader's language, else the built-in text. */
export function applySiteContent(content) {
  if (!content || typeof content !== 'object') return;
  const texts = content.texts || {};
  const images = content.images || {};
  for (const slot of prepareSlots()) {
    if (slot.kind === 'text') {
      const row = texts[slot.key];
      if (!row) continue;
      const value = isAr ? (row.ar || t(row.en || slot.en)) : (row.en || slot.en);
      if (value) slot.holder[slot.prop] = value;
    } else {
      const row = images[slot.key];
      const url = row && typeof row.url === 'string' ? row.url : '';
      if (/^https?:\/\//.test(url)) slot.holder[slot.prop] = url;
      const alt = row && (isAr ? row.alt_ar : row.alt_en);
      if (alt && typeof slot.holder.imageAlt === 'string' && slot.prop === 'image') slot.holder.imageAlt = alt;
    }
  }
}

const CACHE_KEY = 'sg-site-content';

/**
 * Load the site content before the first render: the copy kept from the last visit is applied at once (instant),
 * then the fresh copy is fetched; the app waits for it at most `waitMs`, so a slow network never blocks the site.
 */
export async function loadSiteContent(fetchContent, waitMs = 1200) {
  prepareSlots();
  try {
    const cached = JSON.parse(window.localStorage.getItem(CACHE_KEY) || 'null');
    if (cached) applySiteContent(cached);
  } catch {
    /* no cache */
  }
  const fresh = fetchContent()
    .then((content) => {
      applySiteContent(content);
      try {
        window.localStorage.setItem(CACHE_KEY, JSON.stringify(content));
      } catch {
        /* storage full or blocked */
      }
    })
    .catch(() => {});
  await Promise.race([fresh, new Promise((resolve) => setTimeout(resolve, waitMs))]);
}
