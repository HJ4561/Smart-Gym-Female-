// Import the role names and the hook that reads the signed-in session.
import { ROLES } from '../constants/roles';
import { useAuthSession } from './useAuthSession';

// Tell what the signed-in user may do on the e-invoicing page: both admin roles can read, and only the administrator can change anything.
export function useZatcaAccess() {
  // The role comes from the session of the signed-in user.
  const session = useAuthSession();
  return { canEdit: session?.user?.role === ROLES.ADMIN };
}
