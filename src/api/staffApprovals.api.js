// Import the HTTP helper.
import { apiPostJson } from './httpClient';

// Take back one request that waits for an administrator; only a waiting request can be withdrawn.
export async function withdrawStaffRequest({ id }) {
  await apiPostJson(`/approvals/mine/${encodeURIComponent(id)}/withdraw/`, undefined);
}
