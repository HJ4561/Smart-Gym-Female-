// Import the route constants and the role helpers.
import { ADMIN_ROUTES, COACH_ROUTES, DESK_ROUTES, MEMBER_ROUTES, NUTRITION_ROUTES, OWNER_ROUTES, ROUTES, SHOP_ROUTES, STAFF_ROUTES } from '../constants/routes';
import { isAdminRole, isCoachRole, isDeskRole, isNutritionistRole, isOwnerRole, isShopRole, isStaffPortalRole } from '../constants/roles';

// Return the page a signed-in user lands on: the password screen when a change is required, otherwise the home page of the role.
export function getHomeRoute(user) {
  // A temporary password must be replaced before anything else is available.
  if (user?.must_change_password) return MEMBER_ROUTES.CHANGE_PASSWORD;
  // The owner reads the owner dashboard.
  if (isOwnerRole(user?.role)) return OWNER_ROUTES.HOME;
  // Administrators and managers work in the admin area.
  if (isAdminRole(user?.role)) return ADMIN_ROUTES.DASHBOARD;
  // Coaches work in the coach area.
  if (isCoachRole(user?.role)) return COACH_ROUTES.DASHBOARD;
  // The receptionist works at the front desk.
  if (isDeskRole(user?.role)) return DESK_ROUTES.HOME;
  // The shop manager works in the shop portal.
  if (isShopRole(user?.role)) return SHOP_ROUTES.HOME;
  // The nutritionist works in the nutrition portal.
  if (isNutritionistRole(user?.role)) return NUTRITION_ROUTES.HOME;
  // Any other staff role works in the staff area.
  if (isStaffPortalRole(user?.role)) return STAFF_ROUTES.HOME;
  // Everyone else uses the member area.
  return MEMBER_ROUTES.DASHBOARD;
}

// Tell whether a path equals a root or lies below it, so "/member" matches "/member/profile" but not "/members".
function isInsideArea(path, root) {
  return path === root || path.startsWith(`${root}/`);
}

// Return the root of the area that belongs to the role of a user.
function getAreaRoot(user) {
  if (isOwnerRole(user?.role)) return OWNER_ROUTES.ROOT;
  if (isAdminRole(user?.role)) return ADMIN_ROUTES.ROOT;
  if (isCoachRole(user?.role)) return COACH_ROUTES.ROOT;
  if (isDeskRole(user?.role)) return DESK_ROUTES.ROOT;
  if (isShopRole(user?.role)) return SHOP_ROUTES.ROOT;
  if (isNutritionistRole(user?.role)) return NUTRITION_ROUTES.ROOT;
  if (isStaffPortalRole(user?.role)) return STAFF_ROUTES.ROOT;
  return MEMBER_ROUTES.ROOT;
}

// Decide where to go after signing in: the page that was requested when it belongs to the user's area, otherwise the home page of the role.
export function resolvePostLoginRoute(user, requestedPath) {
  // A forced password change always comes first.
  if (user?.must_change_password) return MEMBER_ROUTES.CHANGE_PASSWORD;
  // Only plain internal paths can be requested; anything else is ignored.
  if (typeof requestedPath === 'string' && requestedPath.startsWith('/') && !requestedPath.startsWith('//')) {
    // The sign-in and password screens are never a useful destination.
    const isExcluded = [ROUTES.LOGIN, ROUTES.LOGIN_ALIAS, MEMBER_ROUTES.CHANGE_PASSWORD].includes(requestedPath);
    // The requested page is kept only when it lies inside the area of the role.
    if (!isExcluded && isInsideArea(requestedPath, getAreaRoot(user))) return requestedPath;
  }
  return getHomeRoute(user);
}
