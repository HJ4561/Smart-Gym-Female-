// Role names exactly as the backend sends them in the "role" field of the user object.
export const ROLES = {
  // Regular gym member; the default role of every signup.
  MEMBER: 'member',
  // Coach account; it works in the coach area.
  TRAINER: 'trainer',
  // Nutrition specialist account; it works in the staff area.
  NUTRITIONIST: 'nutritionist',
  // Front desk account; it works in the staff area and only with the front-desk modules the admin ticked.
  RECEPTIONIST: 'receptionist',
  // Shop manager account; it works in the staff area with the shop.
  SHOP_MANAGER: 'shop_manager',
  // Gym manager; has the same access to the admin area as an administrator.
  MANAGER: 'manager',
  // Administrator of the whole system.
  ADMIN: 'admin',
  // The owner: sees both gyms' numbers on the owner dashboard, read-only.
  OWNER: 'owner',
};

// Roles that are allowed to open the admin area.
export const ADMIN_ROLES = [ROLES.ADMIN, ROLES.MANAGER];

// Tell whether a role belongs to the admin area; unknown or missing roles are never administrators.
export function isAdminRole(role) {
  return ADMIN_ROLES.includes(role);
}

// Tell whether a role belongs to the coach area; only the trainer role does, and unknown or missing roles never do.
export function isCoachRole(role) {
  return role === ROLES.TRAINER;
}

// Roles that sign in to the staff area: the front desk, the shop manager and the nutritionist.
export const STAFF_PORTAL_ROLES = [ROLES.RECEPTIONIST, ROLES.SHOP_MANAGER, ROLES.NUTRITIONIST];

// Tell whether a role belongs to the staff area; unknown or missing roles never do.
export function isStaffPortalRole(role) {
  return STAFF_PORTAL_ROLES.includes(role);
}

// Tell whether a role belongs to the front desk; only the receptionist role does, and unknown or missing roles never do.
export function isDeskRole(role) {
  return role === ROLES.RECEPTIONIST;
}

// Tell whether a role belongs to the nutrition portal; only the nutritionist role does, and unknown or missing roles never do.
export function isNutritionistRole(role) {
  return role === ROLES.NUTRITIONIST;
}

// Tell whether a role belongs to the shop portal; only the shop manager role does, and unknown or missing roles never do.
export function isShopRole(role) {
  return role === ROLES.SHOP_MANAGER;
}

// Tell whether a role is the owner's; only the owner role is, and unknown or missing roles never are.
export function isOwnerRole(role) {
  return role === ROLES.OWNER;
}
