import { t as tr } from '../i18n/translate';
// Currency of every price returned by the backend.
export const PLAN_CURRENCY = 'SAR';

// Number of months that switches the price from the monthly rate to the annual rate.
const ANNUAL_THRESHOLD_MONTHS = 12;

// Price of a signup of N months, for DISPLAY ONLY; the amount charged always comes from the register response.
// Below 12 months it is price_monthly x N, from 12 months it is price_annual x N / 12.
export function getPlanPrice(plan, months) {
  const monthly = Number(plan.price_monthly);
  const annual = Number(plan.price_annual);
  return months < ANNUAL_THRESHOLD_MONTHS ? monthly * months : (annual * months) / ANNUAL_THRESHOLD_MONTHS;
}

// Percentage saved by the annual rate compared with paying monthly; returns 0 when there is no saving.
export function getAnnualSavingPercent(plan) {
  const monthly = Number(plan.price_monthly);
  const annualPerMonth = Number(plan.price_annual) / ANNUAL_THRESHOLD_MONTHS;
  if (!monthly || annualPerMonth >= monthly) return 0;
  return Math.round((1 - annualPerMonth / monthly) * 100);
}

// Convert a Moyasar amount in halalas (7900) to riyals (79).
export const halalasToRiyals = (halalas) => halalas / 100;

// Describe the billing period of a signup in plain words.
export function describePeriod(months) {
  if (months === 1) return 'for 1 month';
  if (months % 12 === 0) return months === 12 ? 'for 1 year' : `for ${months / 12} years`;
  return `for ${months} months`;
}

// Describe the longest single visit allowed by a plan; null means the visit length is unlimited.
export function describeSessionLimit(minutes) {
  return minutes === null || minutes === undefined ? tr('Unlimited visit length') : tr(`Visits up to ${minutes} minutes`);
}
