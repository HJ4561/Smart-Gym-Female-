// Import React helpers.
import { useState } from 'react';
// Import the API call, the texts and the shared loader.
import { getZatcaEvents } from '../api/adminZatca.api';
import { adminZatcaText } from '../data/admin/zatca';
import { useRefreshableResource } from './useRefreshableResource';

// Number of events on one page.
const { pageSize } = adminZatcaText.activity;

// Load the activity list once and page it in the browser.
export function useZatcaEvents() {
  const resource = useRefreshableResource(getZatcaEvents);
  const [page, setPage] = useState(1);
  const events = resource.data ?? [];
  const pageCount = Math.max(1, Math.ceil(events.length / pageSize));
  // A page that no longer exists (after a reload with fewer events) falls back to the last one.
  const current = Math.min(page, pageCount);
  const start = (current - 1) * pageSize;

  return {
    items: events.slice(start, start + pageSize),
    total: events.length,
    page: current,
    pageCount,
    from: events.length === 0 ? 0 : start + 1,
    to: Math.min(start + pageSize, events.length),
    setPage,
    loading: resource.loading,
    error: resource.error,
    reload: resource.reload,
  };
}
