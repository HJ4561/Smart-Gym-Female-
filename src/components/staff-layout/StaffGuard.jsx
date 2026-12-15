// Import router primitives.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
// Import the session hook, the role helpers and the route constants.
import { useAuthSession } from '../../hooks/useAuthSession';
import { isAdminRole, isCoachRole, isDeskRole, isNutritionistRole, isShopRole, isStaffPortalRole } from '../../constants/roles';
import { ADMIN_ROUTES, COACH_ROUTES, DESK_ROUTES, MEMBER_ROUTES, NUTRITION_ROUTES, ROUTES, SHOP_ROUTES } from '../../constants/routes';

// Protect the staff pages: visitors without a session are sent to the sign-in page, a forced password change comes first, and every role outside the staff area is sent to its own area.
export default function StaffGuard() {
  // Read the current session and location.
  const session = useAuthSession();
  const location = useLocation();

  // Redirect anonymous visitors and remember the page they wanted, including its query.
  if (!session) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  // A temporary password has to be replaced before any page opens.
  if (session.user.must_change_password) {
    return <Navigate to={MEMBER_ROUTES.CHANGE_PASSWORD} replace />;
  }
  // Administrators and managers work in the admin area.
  if (isAdminRole(session.user.role)) {
    return <Navigate to={ADMIN_ROUTES.DASHBOARD} replace />;
  }
  // Coaches work in the coach area.
  if (isCoachRole(session.user.role)) {
    return <Navigate to={COACH_ROUTES.DASHBOARD} replace />;
  }
  // The receptionist works at the front desk.
  if (isDeskRole(session.user.role)) {
    return <Navigate to={DESK_ROUTES.HOME} replace />;
  }
  // The shop manager works in the shop portal.
  if (isShopRole(session.user.role)) {
    return <Navigate to={SHOP_ROUTES.HOME} replace />;
  }
  // The nutritionist works in the nutrition portal.
  if (isNutritionistRole(session.user.role)) {
    return <Navigate to={NUTRITION_ROUTES.HOME} replace />;
  }
  // Every other role that is not staff belongs to the member area.
  if (!isStaffPortalRole(session.user.role)) {
    return <Navigate to={MEMBER_ROUTES.DASHBOARD} replace />;
  }

  // Render the staff area.
  return <Outlet />;
}
