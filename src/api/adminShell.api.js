// Import the HTTP helper and the model builders.
import { apiGet, apiPostJson } from './httpClient';
import { buildApprovalCounts } from '../utils/buildApprovalModel';
import { buildActivity, buildAlerts, buildGymNow, buildHealth, buildSearchGroups } from '../utils/buildAdminShellModel';

// Load the alerts that feed the bell badge and the attention list.
export async function getAdminAlerts({ signal } = {}) {
  return buildAlerts(await apiGet('/admin/alerts/', { signal }));
}

// Load the number of people who are inside the gym right now; only the live counter of the heatmap is used.
export async function getGymNow({ signal } = {}) {
  return buildGymNow(await apiGet('/admin/arena-heatmap/', { signal }));
}

// Measure the health and the response time of the backend; a failure is a normal answer ("offline"), only a cancelled request is passed on.
export async function getApiHealth({ signal } = {}) {
  // Moment at which the request leaves the browser.
  const startedAt = performance.now();
  try {
    const answer = await apiGet('/health/', { signal });
    // The response time is the time between sending the request and receiving the answer.
    return buildHealth(answer, performance.now() - startedAt);
  } catch (error) {
    // A cancelled request must stay a cancellation so the caller can ignore it.
    if (error?.name === 'AbortError') throw error;
    // Any other failure means the backend is not healthy.
    return buildHealth(null, 0);
  }
}

// Search members, signups, orders and machines; the text is URL encoded by the client.
export async function searchAdmin(query, { signal } = {}) {
  return buildSearchGroups(await apiGet('/admin/search/', { query: { q: query }, signal }));
}

// Load the number of new items per section since this administrator last looked; the counts feed the badges of the sidebar.
export async function getAdminActivity({ signal } = {}) {
  return buildActivity(await apiGet('/admin/activity/', { signal }));
}

// Tell the backend that the administrator has seen a section, so its count starts again from zero.
export async function markAdminSectionSeen(section) {
  await apiPostJson('/admin/activity/', { section });
}

// Load the number of approval requests that wait for a decision; it feeds the badge of the Approvals link.
export async function getPendingApprovals({ signal } = {}) {
  return buildApprovalCounts(await apiGet('/admin/approvals/counts/', { signal })).total;
}
