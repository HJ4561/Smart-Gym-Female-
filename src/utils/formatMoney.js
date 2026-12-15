// Shared formatter that always shows two decimals, as financial figures do (for example 18540 -> "18,540.00").
const moneyFormatter = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Format an amount of money for display without a currency symbol.
export function formatMoney(amount) {
  return moneyFormatter.format(amount);
}
