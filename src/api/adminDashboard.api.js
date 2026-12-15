// Import the HTTP helper and the model builder.
import { apiGet } from './httpClient';
import { buildDashboard } from '../utils/buildAdminDashboardModel';

// Turn the failure of an optional request into null, so the rest of the dashboard stays on screen; a cancelled request is always passed on.
function optional(request) {
  return request.catch((error) => {
    if (error?.name === 'AbortError') throw error;
    return null;
  });
}

// Load everything the executive dashboard shows for a period ("7d", "30d", "90d" or "ytd").
// The overview and the flow are required; the heatmap, the audit feed, the facility nodes and the occupancy are optional.
export async function getAdminDashboard({ range = '30d', signal } = {}) {
  // The backend expects the period in lower case.
  const query = { range: String(range).toLowerCase() };
  const [overview, flow, heatmap, audit, nodes, occupancy] = await Promise.all([
    apiGet('/admin/overview/', { query, signal }),
    apiGet('/admin/flow-and-revenue/', { query, signal }),
    optional(apiGet('/admin/arena-heatmap/', { signal })),
    optional(apiGet('/admin/audit-feed/', { query: { limit: 20 }, signal })),
    optional(apiGet('/admin/facility-nodes/', { signal })),
    optional(apiGet('/dashboard/occupancy/', { signal })),
  ]);
  // The update time is the moment the answers arrived in the browser.
  return buildDashboard({ overview, flow, heatmap, audit, nodes, occupancy }, new Date());
}
