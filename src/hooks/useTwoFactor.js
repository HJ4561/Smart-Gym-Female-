// Import React state.
import { useState } from 'react';
// Import the API calls, the trusted browser store and the shared hooks.
import { forgetTrustedDevices, getTwoFactorStatus } from '../api/twoFactor.api';
import { clearTrustedDeviceTokens } from '../utils/trustedDevices';
import { useAdminMutation } from './useAdminMutation';
import { useRefreshableResource } from './useRefreshableResource';

// Own the 2-step verification status of the signed-in account and the actions that forget trusted browsers.
// Several answers carry the new status, so "replaceStatus" shows such an answer at once without another request.
export function useTwoFactor() {
  // Load the status; a quiet refresh keeps the old status on screen while the new one is on its way.
  const { data, loading, error, reload, refresh } = useRefreshableResource(getTwoFactorStatus);
  // Status taken from the answer of an action; it is dropped as soon as a newly loaded status arrives.
  const [replacement, setReplacement] = useState(null);
  const [source, setSource] = useState(null);
  if (data !== source) {
    setSource(data);
    setReplacement(null);
  }
  // One mutation for the forget actions, so a second press is ignored while one runs.
  const forgetMutation = useAdminMutation();

  // Forget one trusted browser and show the status of the answer.
  const forgetDevice = async (id) => {
    const result = await forgetMutation.run(() => forgetTrustedDevices({ id }));
    if (result.ok) setReplacement(result.value);
    return result.ok;
  };

  // Forget every trusted browser, also on this device, and show the status of the answer.
  const forgetAll = async () => {
    const result = await forgetMutation.run(() => forgetTrustedDevices({}));
    if (!result.ok) return false;
    clearTrustedDeviceTokens();
    setReplacement(result.value);
    return true;
  };

  // Expose the status and everything the panel needs.
  return {
    status: replacement ?? data,
    loading,
    error,
    reload,
    refresh,
    replaceStatus: setReplacement,
    forgetDevice,
    forgetAll,
    forgetBusy: forgetMutation.busy,
    forgetError: forgetMutation.error,
  };
}
