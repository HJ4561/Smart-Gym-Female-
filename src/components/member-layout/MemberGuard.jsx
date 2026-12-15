// Import router primitives.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
// Import the session hook, the role helpers and the route constants.
import { useAuthSession } from '../../hooks/useAuthSession';
import { isAdminRole, isCoachRole, isStaffPortalRole } from '../../constants/roles';
import { ADMIN_ROUTES, COACH_ROUTES, MEMBER_ROUTES, ROUTES, STAFF_ROUTES } from '../../constants/routes';

// Protect the member pages: visitors without a session are sent to the sign-in page, a forced password change comes first, and administrators and coaches go to their own areas.
export default function MemberGuard() {
  // Read the current session and location.
  const session = useAuthSession();
  const location = useLocation();

  // Redirect anonymous visitors and remember the page they wanted, including its query, so a scanned machine link survives the sign-in.
  if (!session) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  // A temporary password has to be replaced before any page opens.
  if (session.user.must_change_password) {
    return <Navigate to={MEMBER_ROUTES.CHANGE_PASSWORD} replace />;
  }
  // Administrators have no membership, so the member pages would only show errors.
  if (isAdminRole(session.user.role)) {
    return <Navigate to={ADMIN_ROUTES.DASHBOARD} replace />;
  }
  // The front desk, the shop manager and the nutritionist have their own area.
  if (isStaffPortalRole(session.user.role)) {
    return <Navigate to={STAFF_ROUTES.HOME} replace />;
  }
  // Coaches have their own area; the member calls would fail for a coach.
  if (isCoachRole(session.user.role)) {
    return <Navigate to={COACH_ROUTES.DASHBOARD} replace />;
  }

  // Render the member area.
  return <Outlet />;
}
