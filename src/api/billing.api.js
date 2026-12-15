// Import the HTTP helper and the error type.
import { ApiError, apiGet } from './httpClient';
// Import the calls that read the plans and the facilities of the member.
import { getPlans } from './plans.api';
import { getMemberFacilities } from './memberFacilities.api';
// Import the calls that read the timetable, the nutrition plans and the videos of a machine, which carry the prices of the new purposes.
import { getClasses } from './classes.api';
import { getPlans as getNutritionPlans } from './nutrition.api';
import { getMachineVideos } from './machineVideos.api';
// Import the builders that turn backend answers into the shapes the pages use.
import { buildInvoices, buildMethods, buildPayable, buildSummary, buildTransaction, buildTransactions } from '../utils/buildPaymentsModel';
import { t as tr } from '../i18n/translate';

// Run an optional request: a failure becomes the fallback value, but a cancelled request is passed on.
async function optional(request, fallback) {
  try {
    return await request;
  } catch (error) {
    // A cancelled request must stay cancelled so the caller can ignore its result.
    if (error?.name === 'AbortError') throw error;
    return fallback;
  }
}

// Load everything the payments page shows with four requests that run at the same time.
// The summary and the transactions are required, so their failure rejects and the page shows its error state.
// The accepted methods and the invoices are optional: when they fail the page still works with empty data.
export async function getBillingPage({ signal } = {}) {
  // Start the four requests together so the page waits for the slowest one only.
  const [summary, transactions, methods, invoices] = await Promise.all([
    apiGet('/payments/summary/', { signal }),
    apiGet('/payments/transactions/', { signal }),
    optional(apiGet('/payments/methods/', { signal }), null),
    optional(apiGet('/payments/invoices/', { signal }), []),
  ]);
  // Shape every answer defensively before it reaches the page.
  return {
    summary: buildSummary(summary),
    methods: buildMethods(methods),
    transactions: buildTransactions(transactions),
    invoices: buildInvoices(invoices),
  };
}

// Load the transactions of the member narrowed by the search text, a status, a type and the first and last day (YYYY-MM-DD, both included).
// An empty filter is not sent, so a call without filters returns every transaction.
export async function getTransactions({ q, status, type, from, to, signal } = {}) {
  const query = { q: q || undefined, status: status || undefined, type: type || undefined, from: from || undefined, to: to || undefined };
  return buildTransactions(await apiGet('/payments/transactions/', { query, signal }));
}

// Load the full details of one transaction, used for the receipt download.
export async function getTransactionReceipt(reference, { signal } = {}) {
  // The reference is part of the path, so it is encoded to keep unusual characters from changing the address.
  const answer = await apiGet(`/payments/transactions/${encodeURIComponent(reference)}/`, { signal });
  const transaction = buildTransaction(answer);
  // An answer without a transaction reference counts as a missing transaction.
  if (!transaction) throw new ApiError({ status: 404, detail: tr('Transaction not found.') });
  return transaction;
}

// Load what a member is about to pay for, so the price is visible before anything is charged.
// The price is read from the catalogue; when it cannot be read the price stays unknown and only the card option is offered.
// The three newer purposes read already shaped data: a class of the timetable, a video of a machine and a nutrition plan of the member.
export async function getPayable(purpose, id, { months, kind, date, machine, signal } = {}) {
  // Source of the price for the purpose; it stays null when the request fails.
  let raw = null;
  try {
    if (purpose === 'course') {
      // A course carries its own price.
      raw = await apiGet(`/catalog/courses/${encodeURIComponent(id)}/`, { signal });
    } else if (purpose === 'trainer_session') {
      // A session is one entry of the list of sessions of the member.
      const sessions = await apiGet('/catalog/sessions/', { signal });
      raw = Array.isArray(sessions) ? (sessions.find((session) => String(session?.id) === String(id)) ?? null) : null;
    } else if (purpose === 'shop_order') {
      // The order is read defensively because the fields that carry its amount are not documented.
      raw = await apiGet(`/shop/orders/${encodeURIComponent(id)}/`, { signal });
    } else if (purpose === 'renewal') {
      // A renewal is priced from the plan in the catalogue.
      const plans = await getPlans({ signal });
      raw = Array.isArray(plans) ? (plans.find((plan) => String(plan?.id) === String(id)) ?? null) : null;
    } else if (purpose === 'facility_addon') {
      // An add-on is one item of the facilities of the member, which carry the add-on price.
      const facilities = await getMemberFacilities({ signal });
      raw = facilities.find((facility) => String(facility?.id) === String(id)) ?? null;
    } else if (purpose === 'class_pass') {
      // A class is one entry of the timetable; its price depends on whether the whole class or one session is paid.
      const timetable = await getClasses({ signal });
      raw = timetable.classes.find((item) => String(item.id) === String(id)) ?? null;
    } else if (purpose === 'video') {
      // A video is priced from the video list of its machine; without the machine the price stays unknown.
      if (machine !== undefined && machine !== null && machine !== '') {
        const list = await getMachineVideos(machine, { signal });
        raw = list.videos.find((video) => String(video.id) === String(id)) ?? null;
      }
    } else if (purpose === 'nutrition_plan') {
      // A nutrition plan is one entry of the plans of the member.
      const plans = await getNutritionPlans({ signal });
      raw = plans.find((plan) => String(plan.id) === String(id)) ?? null;
    }
  } catch (error) {
    // A cancelled request is passed on; any other failure leaves the price unknown.
    if (error?.name === 'AbortError') throw error;
    raw = null;
  }
  return buildPayable(purpose, id, raw, { months, kind, date });
}
