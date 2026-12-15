// Import the context hook and the shared context.
import { useContext } from 'react';
import { DeskAccessContext } from '../context/deskAccess.context';

// Read the front-desk modules of the signed-in receptionist and whether they are still loading, plus a helper that tells whether one module is available.
export function useDeskAccess() {
  const { modules, loading } = useContext(DeskAccessContext);
  return { modules, loading, has: (key) => modules.includes(key) };
}
