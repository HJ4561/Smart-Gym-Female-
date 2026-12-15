// Import the HTTP helper and the model builders.
import { apiGet } from './httpClient';
import { buildAttention, buildGrowth, buildKpis } from '../utils/buildAdminInsightsModel';

// Turn the failure of an optional request into null, so the rest of the page stays on screen; a cancelled request is always passed on.
function optional(request) {
  return request.catch((error) => {
    if (error?.name === 'AbortError') throw error;
    return null;
  });
}

// Load the membership insights: the headline figures, the 12 month growth, and the work that waits for an administrator.
// The figures and the growth are required; the suggested actions and the alerts are optional and leave their part empty when they fail.
export async function getAdminInsights({ signal } = {}) {
  const [kpis, growth, insights, alerts] = await Promise.all([
    apiGet('/admin/analytics/kpis/', { signal }),
    apiGet('/admin/analytics/growth/', { signal }),
    optional(apiGet('/admin/analytics/insights/', { signal })),
    optional(apiGet('/admin/alerts/', { signal })),
  ]);
  return {
    kpis: buildKpis(kpis),
    growth: buildGrowth(growth),
    attention: buildAttention({ alerts, insights }),
    // The update time is the moment the answers arrived in the browser.
    updatedAt: new Date().toISOString(),
  };
}
