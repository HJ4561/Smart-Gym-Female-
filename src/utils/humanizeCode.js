// Turn a backend code such as "front_desk" or "no_show" into readable text such as "Front desk" or "No show".
// Underscores become spaces and the first letter is upper case; empty or non-text input gives an empty text.
export function humanizeCode(code) {
  if (typeof code !== 'string') return '';
  const text = code.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}
