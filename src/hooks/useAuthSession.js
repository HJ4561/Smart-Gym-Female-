// Import the React helper that subscribes to an external store.
import { useSyncExternalStore } from 'react';
// Import the session store.
import { getSession, subscribeToSession } from '../utils/authSession';

// Return the current session, or null when nobody is signed in; components re-render when the session changes.
export function useAuthSession() {
  // The last argument is the value used while rendering on a server, where nobody is signed in.
  return useSyncExternalStore(subscribeToSession, getSession, () => null);
}
