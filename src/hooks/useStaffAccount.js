// Import React helpers.
import { useEffect, useState } from 'react';
// Import the API call, the session helpers and the model helper.
import { getStaffAccount } from '../api/staffAccount.api';
import { updateSession } from '../utils/authSession';
import { buildStaffModules } from '../utils/buildStaffModules';
import { useAuthSession } from './useAuthSession';

// Load the account of the signed-in staff member once, keep its front-desk modules in the session and expose them with the loading and error state.
// While the answer is on its way the modules stored in the session are used.
export function useStaffAccount() {
  // Read the session and the modules it already holds.
  const session = useAuthSession();
  const userId = session?.user?.id;
  const [state, setState] = useState({ loading: true, error: false });

  useEffect(() => {
    // Nothing to load without a session.
    if (userId === undefined) return undefined;
    const controller = new AbortController();
    getStaffAccount({ signal: controller.signal })
      .then((account) => {
        updateSession({ user: { modules: buildStaffModules(account?.modules) } });
        setState({ loading: false, error: false });
      })
      .catch((error) => {
        // A cancelled call is not a failure.
        if (error?.name === 'AbortError') return;
        setState({ loading: false, error: true });
      });
    return () => controller.abort();
  }, [userId]);

  return { user: session?.user ?? null, modules: buildStaffModules(session?.user?.modules), ...state };
}
