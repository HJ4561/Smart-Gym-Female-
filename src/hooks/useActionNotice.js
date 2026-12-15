// Import React helpers.
import { useCallback, useState } from 'react';
// Import the toast calls and the check that tells whether a Toaster is mounted.
import { hasToaster, toast } from '../utils/toastStore';

// Message that is empty and hidden.
const IDLE = { status: 'idle', message: '' };

// Hold the message that reports the result of the last action ("success", "error" or "info").
export function useActionNotice() {
  // Current message; "idle" hides it. With a Toaster on screen the result appears as a toast instead, and this stays idle so the page shows no second copy.
  const [notice, setNotice] = useState(IDLE);
  // Show a message of the given kind.
  const show = useCallback((status, message) => {
    // A toast of a known kind is shown when a Toaster is mounted; the inline message is the fallback (for example in tests or a screen without a Toaster).
    if (message && typeof toast[status] === 'function' && hasToaster()) {
      toast[status](message);
      setNotice(IDLE);
      return;
    }
    setNotice({ status, message });
  }, []);
  return { notice, show };
}
