// Import router primitives.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
// Import the session hook, the role helper, the home route helper and the route constants.
import { useAuthSession } from '../../hooks/useAuthSession';
import { isNutritionistRole } from '../../constants/roles';
import { getHomeRoute } from '../../utils/getHomeRoute';
import { ROUTES } from '../../constants/routes';

// Protect the nutrition portal pages: visitors without a session are sent to the sign-in page, a forced password change comes first, and every role other than the nutritionist is sent to the home page of its own area.
export default function NutritionGuard() {
  // Read the current session and location.
  const session = useAuthSession();
  const location = useLocation();

  // Redirect anonymous visitors and remember the page they wanted, including its query.
  if (!session) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  // Everyone who is not a nutritionist, and a nutritionist who must change the password first, goes where the role belongs.
  if (session.user.must_change_password || !isNutritionistRole(session.user.role)) {
    return <Navigate to={getHomeRoute(session.user)} replace />;
  }

  // Render the nutrition portal.
  return <Outlet />;
}
