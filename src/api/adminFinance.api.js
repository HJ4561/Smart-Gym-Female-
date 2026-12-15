// Import the HTTP helpers, the download helper and the model builders.
import { ApiError, apiDownload, apiGet, apiPostJson } from './httpClient';
import { buildFinanceSummary, buildMonths, buildStreams, buildTopMembers, buildTransaction, buildTransactionDetail, buildTransactionPage } from '../utils/buildFinanceModel';
import { downloadBlob } from '../utils/downloadBlob';
import { t as tr } from '../i18n/translate';

// Turn the failure of an optional request into null, so the rest of the page stays on screen; a cancelled request is always passed on.
function optional(request) {
  return request.catch((error) => {
    if (error?.name === 'AbortError') throw error;
    return null;
  });
}

// Load the finance report of a period ("7d", "30d", "90d" or "ytd").
// The overview and the monthly revenue are required; the streams and the top members are optional and are null when they fail.
export async function getAdminFinanceReport({ range = '30d', signal } = {}) {
  // The backend expects the period in lower case.
  const query = { range: String(range).toLowerCase() };
  const [overview, monthly, streams, topMembers] = await Promise.all([
    apiGet('/admin/finance/overview/', { query, signal }),
    apiGet('/admin/finance/revenue-monthly/', { query: { months: 12 }, signal }),
    optional(apiGet('/admin/finance/revenue-streams/', { query, signal })),
    optional(apiGet('/admin/finance/top-members/', { query: { limit: 5 }, signal })),
  ]);
  return {
    summary: buildFinanceSummary(overview),
    months: buildMonths(monthly),
    streams: streams === null ? null : buildStreams(streams),
    topMembers: topMembers === null ? null : buildTopMembers(topMembers),
  };
}

// Load one page of the ledger; only the search text, the type, the status and the dates that are set are sent.
// The ledger lists every transaction, so it is not limited to the report period; the dates (YYYY-MM-DD) narrow it when they are set.
export async function getAdminTransactions({ page = 1, q = '', type = '', status = '', from = '', to = '', signal } = {}) {
  const query = { page, q: q || undefined, type: type || undefined, filter_status: status || undefined, filter_after: from || undefined, filter_before: to || undefined };
  return buildTransactionPage(await apiGet('/admin/finance/transactions/', { query, signal }));
}

// Read one transaction from the backend by the key that is put in the path.
function readTransaction(key, signal) {
  return apiGet(`/admin/finance/transactions/${encodeURIComponent(key)}/`, { signal });
}

// Load the detail of one transaction. The backend identifies it by its numeric id, so that is tried first and the TXN reference is the fallback.
// An answer without a reference is treated as "not found".
export async function getAdminTransaction({ id, reference }, { signal } = {}) {
  let raw;
  try {
    raw = await readTransaction(id || reference, signal);
  } catch (error) {
    if (error?.name === 'AbortError' || !id || !reference || id === reference) throw error;
    raw = await readTransaction(reference, signal);
  }
  if (buildTransaction(raw) === null) throw new ApiError({ status: 404, detail: tr('The transaction could not be found.') });
  return buildTransactionDetail(raw);
}

// Send the receipt of a transaction to the e-mail address of the member and return the sentence of the backend.
// The numeric id is used; only a "not found" answer falls back to the reference, so a receipt is never sent twice.
export async function emailReceipt({ id, reference }) {
  const send = (key) => apiPostJson(`/admin/finance/transactions/${encodeURIComponent(key)}/email-receipt/`);
  let answer;
  try {
    answer = await send(id || reference);
  } catch (error) {
    if (error?.status !== 404 || !id || !reference || id === reference) throw error;
    answer = await send(reference);
  }
  return typeof answer?.detail === 'string' ? answer.detail : '';
}

// Download the CSV statement of every transaction of the range, including locker credit and refunds.
export async function downloadFinanceStatement(range) {
  const period = String(range).toLowerCase();
  const { blob } = await apiDownload('/admin/finance/transactions/export/', { query: { range: period } });
  downloadBlob(`smartgym-statement-${period}.csv`, blob);
}
