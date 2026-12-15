// Format a numeric amount with thousands separators for display (for example 45000 -> "45,000" and 79 -> "79").
export function formatPrice(amount) {
  // Show at most two decimals so riyal amounts such as 79.5 stay readable; the site charges in SAR and uses one fixed grouping style.
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(amount);
}
