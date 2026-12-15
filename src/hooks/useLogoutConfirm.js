// Import React helpers.
import { useCallback, useState } from 'react';
// Import the hook that performs the sign out.
import { useLogout } from './useLogout';

// Own the confirmation step of a sign out.
// "requestLogout" opens the dialog; "dialogProps" are spread onto LogoutConfirmDialog, whose confirm button ends the session.
export function useLogoutConfirm() {
  // Function that ends the session and opens the sign-in page.
  const logout = useLogout();
  // Whether the confirmation dialog is open.
  const [open, setOpen] = useState(false);

  // Open the dialog.
  const requestLogout = useCallback(() => setOpen(true), []);
  // Close the dialog and keep the person signed in.
  const cancel = useCallback(() => setOpen(false), []);
  // End the session after the person confirmed.
  const confirm = useCallback(() => {
    setOpen(false);
    logout();
  }, [logout]);

  return { requestLogout, dialogProps: { open, onConfirm: confirm, onCancel: cancel } };
}
