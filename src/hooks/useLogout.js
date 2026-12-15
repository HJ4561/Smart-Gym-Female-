// Import the router helper that moves the user to the sign-in page.
import { useNavigate } from 'react-router-dom';
// Import the API call, the session store and the route constants.
import { logoutUser } from '../api/auth.api';
import { clearSession, getRefreshToken } from '../utils/authSession';
import { ROUTES } from '../constants/routes';

// Return a function that ends the session and opens the sign-in page.
export function useLogout() {
  // Router function used to leave the protected area.
  const navigate = useNavigate();

  // Tell the server first, but always clear the local session, even when the request fails or the access token has expired.
  return () => {
    // The refresh token has to be read before the session is cleared.
    const refresh = getRefreshToken();
    if (refresh) {
      logoutUser(refresh).catch(() => {
        // A failed request must never keep the user signed in on this device.
      });
    }
    clearSession();
    navigate(ROUTES.LOGIN, { replace: true });
  };
}
