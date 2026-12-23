// Import router primitives.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
// Import the session hook, the role helper, the home route helper and the route constants.
import { useAuthSession } from '../../hooks/useAuthSession';
import { isOwnerRole } from '../../constants/roles';
import { getHomeRoute } from '../../utils/getHomeRoute';
import { ROUTES } from '../../constants/routes';

// Protect the owner dashboard: visitors without a session go to the sign-in page, a forced password change comes first, and every other role goes to the home page of its own area.
export default function OwnerGuard() {
  const session = useAuthSession();
  const location = useLocation();
  if (!session) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  if (session.user.must_change_password || !isOwnerRole(session.user.role)) {
    return <Navigate to={getHomeRoute(session.user)} replace />;
  }
  return <Outlet />;
}
