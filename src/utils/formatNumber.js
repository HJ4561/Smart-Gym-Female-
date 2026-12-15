// Shared formatter that groups thousands (for example 1420 -> "1,420").
const numberFormatter = new Intl.NumberFormat('en-US');

// Format a whole number for display.
export function formatNumber(value) {
  return numberFormatter.format(value);
}
