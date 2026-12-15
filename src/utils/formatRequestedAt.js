import { t as tr } from '../i18n/translate';
// Time zone of the branch; requests are dated in it so "today" means the same day for every administrator.
const ZONE = 'Asia/Riyadh';

// Calendar day (YYYY-MM-DD) of a moment in the branch time zone; the Canadian locale prints ISO order.
const dayOf = (date) => date.toLocaleDateString('en-CA', { timeZone: ZONE });

// Describe when a request was made: "Today, 09:20 AM", "Yesterday, 04:15 PM" or a calendar date such as "12 Oct 2026".
export function formatRequestedAt(isoDate) {
  const moment = new Date(isoDate);
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  // Recent requests also show the time of day.
  const time = moment.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: ZONE });
  if (dayOf(moment) === dayOf(now)) return tr(`Today, ${time}`);
  if (dayOf(moment) === dayOf(yesterday)) return tr(`Yesterday, ${time}`);
  return moment.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: ZONE });
}

// Tell whether a moment lies on the current calendar day of the branch.
export function isTodayInBranch(isoDate) {
  return dayOf(new Date(isoDate)) === dayOf(new Date());
}
