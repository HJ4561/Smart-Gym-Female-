// Import router primitives.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
// Import the session hook, the role helper, the home route helper and the route constants.
import { useAuthSession } from '../../hooks/useAuthSession';
import { isShopRole } from '../../constants/roles';
import { getHomeRoute } from '../../utils/getHomeRoute';
import { ROUTES } from '../../constants/routes';

// Protect the shop portal pages: visitors without a session are sent to the sign-in page, a forced password change comes first, and every role other than the shop manager is sent to the home page of its own area.
export default function ShopGuard() {
  // Read the current session and location.
  const session = useAuthSession();
  const location = useLocation();

  // Redirect anonymous visitors and remember the page they wanted, including its query.
  if (!session) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  // Everyone who is not a shop manager, and a shop manager who must change the password first, goes where the role belongs.
  if (session.user.must_change_password || !isShopRole(session.user.role)) {
    return <Navigate to={getHomeRoute(session.user)} replace />;
  }

  // Render the shop portal.
  return <Outlet />;
}
