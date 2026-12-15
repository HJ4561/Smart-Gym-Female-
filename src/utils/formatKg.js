// Import the shared number formatter.
import { formatPrice } from './formatPrice';

// Format a weight in kilograms with at most one decimal and no trailing ".0" (for example 62 -> "62" and 62.46 -> "62.5").
export function formatKg(value) {
  const number = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return formatPrice(Math.round(number * 10) / 10);
}
