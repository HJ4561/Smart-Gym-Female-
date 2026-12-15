// Read a typed decimal number such as "54.99"; only plain digits with an optional fraction are accepted.
// The result is null when the text is empty, negative, not a number or has more fraction digits than allowed.
export function parseDecimal(text, { maxDecimals = 2 } = {}) {
  const value = String(text ?? '').trim();
  const match = /^\d+(?:\.(\d+))?$/.exec(value);
  if (!match) return null;
  // Reject more fraction digits than the field allows.
  if ((match[1] ?? '').length > maxDecimals) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

// Read a typed whole number such as "90"; the result is null for empty text, fractions, negatives and anything else.
export function parseWhole(text) {
  const value = String(text ?? '').trim();
  if (!/^\d+$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : null;
}
