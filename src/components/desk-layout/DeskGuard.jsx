// Import router primitives.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
// Import the session hook, the role helpers and the route constants.
import { useAuthSession } from '../../hooks/useAuthSession';
import { isAdminRole, isCoachRole, isDeskRole, isNutritionistRole, isShopRole, isStaffPortalRole } from '../../constants/roles';
import { ADMIN_ROUTES, COACH_ROUTES, MEMBER_ROUTES, NUTRITION_ROUTES, ROUTES, SHOP_ROUTES, STAFF_ROUTES } from '../../constants/routes';

// Protect the front desk pages: visitors without a session are sent to the sign-in page, a forced password change comes first, and every role other than the receptionist is sent to its own area.
export default function DeskGuard() {
  // Read the current session and location.
  const session = useAuthSession();
  const location = useLocation();

  // Redirect anonymous visitors and remember the page they wanted, including its query.
  if (!session) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  const { role, must_change_password: mustChangePassword } = session.user;
  // A temporary password has to be replaced before any page opens.
  if (mustChangePassword) {
    return <Navigate to={MEMBER_ROUTES.CHANGE_PASSWORD} replace />;
  }
  // Administrators and managers work in the admin area.
  if (isAdminRole(role)) {
    return <Navigate to={ADMIN_ROUTES.DASHBOARD} replace />;
  }
  // Coaches work in the coach area.
  if (isCoachRole(role)) {
    return <Navigate to={COACH_ROUTES.DASHBOARD} replace />;
  }
  // The shop manager works in the shop portal.
  if (isShopRole(role)) {
    return <Navigate to={SHOP_ROUTES.HOME} replace />;
  }
  // The nutritionist works in the nutrition portal.
  if (isNutritionistRole(role)) {
    return <Navigate to={NUTRITION_ROUTES.HOME} replace />;
  }
  // Any other staff role works in the staff area.
  if (isStaffPortalRole(role) && !isDeskRole(role)) {
    return <Navigate to={STAFF_ROUTES.HOME} replace />;
  }
  // Every other role belongs to the member area.
  if (!isDeskRole(role)) {
    return <Navigate to={MEMBER_ROUTES.DASHBOARD} replace />;
  }

  // Render the front desk.
  return <Outlet />;
}
