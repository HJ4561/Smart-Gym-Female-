// Import router primitives.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
// Import the session hook, the role helpers and the route constants.
import { useAuthSession } from '../../hooks/useAuthSession';
import { isAdminRole, isCoachRole, isStaffPortalRole } from '../../constants/roles';
import { COACH_ROUTES, MEMBER_ROUTES, ROUTES, STAFF_ROUTES } from '../../constants/routes';

// Protect the admin pages: only signed-in administrators and managers may open them.
export default function AdminGuard() {
  // Read the current session and location.
  const session = useAuthSession();
  const location = useLocation();

  // Redirect anonymous visitors and remember where they wanted to go.
  if (!session) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location.pathname }} />;
  }
  // A temporary password has to be replaced before any page opens.
  if (session.user.must_change_password) {
    return <Navigate to={MEMBER_ROUTES.CHANGE_PASSWORD} replace />;
  }
  // A coach belongs to the coach area.
  if (isCoachRole(session.user.role)) {
    return <Navigate to={COACH_ROUTES.DASHBOARD} replace />;
  }
  // The front desk, the shop manager and the nutritionist have their own area.
  if (isStaffPortalRole(session.user.role)) {
    return <Navigate to={STAFF_ROUTES.HOME} replace />;
  }
  // Every other role belongs to the member area.
  if (!isAdminRole(session.user.role)) {
    return <Navigate to={MEMBER_ROUTES.DASHBOARD} replace />;
  }

  // Render the admin area.
  return <Outlet />;
}
