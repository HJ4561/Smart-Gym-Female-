import { isAr } from '../i18n/lang';
// Read a text value that the backend may send either as a plain string or as a translated object with "en" and "ar" keys.
// The English text is preferred; the Arabic text is used when the English one is empty; anything else becomes an empty string.
export function pickLocalizedText(value) {
  // A plain string is already the final text, so only the surrounding whitespace is removed.
  if (typeof value === 'string') return value.trim();
  // Null, undefined, numbers and arrays carry no readable text.
  if (!value || typeof value !== 'object' || Array.isArray(value)) return '';
  // In Arabic the Arabic text comes first (staff fill it in the admin); English is the fallback.
  const arabic = typeof value.ar === 'string' ? value.ar.trim() : '';
  if (isAr && arabic) return arabic;
  // Read the English text when it is a string, and remove the surrounding whitespace.
  const english = typeof value.en === 'string' ? value.en.trim() : '';
  // Use the English text as soon as it contains something readable.
  if (english) return english;
  // Fall back to the Arabic text when the English text is empty or missing.
  return typeof value.ar === 'string' ? value.ar.trim() : '';
}
