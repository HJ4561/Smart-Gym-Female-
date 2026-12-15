// English → Arabic for every text on the site. ar.json holds the translations keyed by the English text;
// keys with {0}, {1}… are templates ("{0} members joined") whose parts are carried into the Arabic.
import { isAr } from './lang';
import AR from './ar.json';

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Templates compiled once: the English pattern with its slots, and the Arabic to fill.
const TEMPLATES = isAr
  ? Object.entries(AR)
      .filter(([key]) => /\{\d+\}/.test(key))
      .map(([key, ar]) => {
        const slots = [];
        const source = key.split(/(\{\d+\})/).map((part) => {
          const m = /^\{(\d+)\}$/.exec(part);
          if (!m) return escape(part);
          slots.push(Number(m[1]));
          return '([\\s\\S]+?)';
        }).join('');
        return { re: new RegExp(`^${source}$`), slots, ar, fixed: key.replace(/\{\d+\}/g, '').length };
      })
      // The most specific template (most fixed text) wins.
      .sort((a, b) => b.fixed - a.fixed)
  : [];

const cache = new Map();

/** The Arabic of an English text when the site is in Arabic; the text itself otherwise or when unknown. */
export function t(text) {
  if (!isAr || typeof text !== 'string' || !text.trim()) return text;
  const hit = AR[text];
  if (typeof hit === 'string' && hit) return hit;
  if (cache.has(text)) return cache.get(text);
  // Keep the outer spaces of a text (" · ", "Day ") and translate the words inside.
  const trimmed = text.trim();
  if (trimmed !== text && typeof AR[trimmed] === 'string') {
    const out = text.replace(trimmed, AR[trimmed]);
    cache.set(text, out);
    return out;
  }
  let out = text;
  for (const tpl of TEMPLATES) {
    const m = tpl.re.exec(trimmed);
    if (!m) continue;
    const values = {};
    tpl.slots.forEach((slot, i) => { values[slot] = t(m[i + 1]); });
    out = text.replace(trimmed, tpl.ar.replace(/\{(\d+)\}/g, (_, n) => values[n] ?? ''));
    break;
  }
  cache.set(text, out);
  return out;
}

// Keys whose values are codes, paths or styles, never words on the screen.
const KEEP = new Set(['id', 'key', 'value', 'to', 'href', 'path', 'src', 'image', 'variant', 'tone', 'kind', 'type',
  'className', 'target', 'anchor', 'slug', 'query', 'code', 'mood', 'gesture', 'side', 'level', 'filter', 'icon',
  'field', 'brochureHref', 'mapUrl', 'email', 'phone', 'whatsapp', 'url', 'route', 'param', 'format',
  'pattern', 'accept', 'inputMode', 'autoComplete', 'method', 'purpose', 'status', 'category', 'sort']);

const isComponent = (fn) => /^[A-Z]/.test(fn.name || '') || fn.$$typeof !== undefined;

/** A function of a text module, made to answer in Arabic: string answers are translated, others pass through. */
function wrap(fn) {
  if (fn.__localized) return fn;
  const wrapped = function localized(...args) {
    const out = fn.apply(this, args);
    return typeof out === 'string' ? t(out) : out;
  };
  wrapped.__localized = true;
  return wrapped;
}

/** Translate a texts object in place: strings, arrays and nested objects; functions answer in Arabic. */
export function localize(value, seen = new WeakSet()) {
  if (!isAr || value === null || typeof value !== 'object' || seen.has(value)) return value;
  if (Object.getPrototypeOf(value) !== Object.prototype && !Array.isArray(value)) return value;
  if (Object.isFrozen(value)) return value;
  seen.add(value);
  for (const key of Object.keys(value)) {
    const item = value[key];
    if (typeof item === 'string') {
      // "value" holds codes in option lists and words in display rows: only words (with a space) are translated.
      if (!KEEP.has(key) || (key === 'value' && /\s/.test(item.trim()))) value[key] = t(item);
    } else if (typeof item === 'function') {
      if (!isComponent(item) && !KEEP.has(key)) value[key] = wrap(item);
    } else if (item && typeof item === 'object') {
      localize(item, seen);
    }
  }
  return value;
}
