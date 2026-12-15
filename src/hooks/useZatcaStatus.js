// Import React helpers.
import { useCallback, useState } from 'react';
// Import the API call and the shared loader.
import { getZatcaStatus } from '../api/adminZatca.api';
import { useRefreshableResource } from './useRefreshableResource';

// Load the status object of the e-invoicing setup once for the whole page.
// Every call that changes something answers with the whole status object, so "applyStatus" stores that answer instead of loading again.
export function useZatcaStatus() {
  // The status that comes from loading, with a quiet refresh that keeps the current data on screen.
  const resource = useRefreshableResource(getZatcaStatus);
  // The status that a write call returned; it is shown until a newly loaded status arrives.
  const [applied, setApplied] = useState(null);
  const [source, setSource] = useState(resource.data);
  if (resource.data !== source) {
    setSource(resource.data);
    setApplied(null);
  }
  const status = applied ?? resource.data;

  // Store the status object that a write call returned.
  const applyStatus = useCallback((next) => {
    if (next) setApplied(next);
  }, []);

  // Replace only the six counters, for example with the ones that the retry answer carries.
  const applySummary = useCallback(
    (summary) => {
      if (summary && status) setApplied({ ...status, summary });
    },
    [status],
  );

  return { status, loading: resource.loading, error: resource.error, reload: resource.reload, refresh: resource.refresh, applyStatus, applySummary };
}
