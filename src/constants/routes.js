// Central list of every route path so links are never hard-coded inside components.
export const ROUTES = {
  // Landing page.
  HOME: "/",
  // About the studio, its zones, equipment and team.
  FACILITIES: "/facilities",
  // Programs, weekly schedule and personal training.
  SERVICES: "/services",
  // Membership plans, comparison, offers and FAQs.
  MEMBERSHIP: "/membership",
  // Articles and wellness insights.
  INSIGHTS: "/insights",
  // Contact form, concierge details and location.
  CONTACT: "/contact",
  // Shared sign-in page for every role; after signing in the user lands on the dashboard of their role.
  LOGIN: "/login",
  // Alias of the sign-in page so saved links to the member address still work; it forwards to the shared sign-in page.
  LOGIN_ALIAS: "/member/login",
  // Sign-in addresses that the backend documentation names per role; they all forward to the shared sign-in page.
  LOGIN_COACH: "/coach/login",
  LOGIN_STAFF: "/staff/login",
  LOGIN_ADMIN: "/admin/login",
  // Membership signup with live selfie and online payment.
  JOIN: "/join",
  // Page Moyasar sends the member back to after paying; it verifies the payment with the backend.
  PAYMENT_CALLBACK: "/join/payment-callback",
  // Route pattern of a single article page; the slug comes from the article list.
  ARTICLE: "/insights/:slug",
};

// Build the address of one article page from its slug.
export const buildArticlePath = (slug) =>
  `${ROUTES.INSIGHTS}/${encodeURIComponent(slug)}`;

// Build the signup address, optionally preselecting a plan and a duration.
export function buildJoinPath({ planId, months } = {}) {
  const params = new URLSearchParams();
  if (planId) params.set("plan", planId);
  if (months) params.set("months", months);
  const query = params.toString();
  return query ? `${ROUTES.JOIN}?${query}` : ROUTES.JOIN;
}

// Section anchors used for deep links such as "/services#schedule".
export const ANCHORS = {
  // Weekly class timetable on the Services page.
  SCHEDULE: `${ROUTES.SERVICES}#schedule`,
  // Personal training block on the Services page.
  PERSONAL_TRAINING: `${ROUTES.SERVICES}#personal-training`,
  // Plan cards on the Membership page.
  MEMBERSHIP_PLANS: `${ROUTES.MEMBERSHIP}#plans`,
  // Frequently asked questions on the Membership page.
  MEMBERSHIP_FAQ: `${ROUTES.MEMBERSHIP}#faqs`,
  // Booking form on the Contact page.
  BOOKING_FORM: `${ROUTES.CONTACT}#book-trial`,
};

// Route paths of the private member area; every member page and link takes its address from this object.
export const MEMBER_ROUTES = {
  // Root of the member area; it forwards the visitor to the dashboard.
  ROOT: "/member",
  // Screen where a new password is chosen, forced after a temporary password and open to everyone who is signed in.
  CHANGE_PASSWORD: "/member/change-password",
  // Public page where an email with a password reset link is requested.
  FORGOT_PASSWORD: "/member/forgot-password",
  // Public page that the emailed reset link opens; the identifier and the token travel in the query string.
  RESET_PASSWORD: "/member/reset-password",
  // Overview page with statistics, live telemetry and recent workouts.
  DASHBOARD: "/member/dashboard",
  // Notification centre with alerts about workouts, payments and achievements.
  NOTIFICATIONS: "/member/notifications",
  // Machine catalogue with usage instructions, rest timer and set logger.
  MACHINE_GUIDE: "/member/machine-guide",
  // Address printed inside the QR codes of the machines; it forwards to the machine guide and keeps the scanned tag.
  MACHINE_QR_LINK: "/dashboard/machine-guide",
  // Recorded masterclasses and course library.
  COURSES: "/member/courses",
  // Page of one course: what it is, the coach, the syllabus week by week, the reviews and the join button.
  COURSE_DETAIL: "/member/courses/:courseId",
  // Video player for the courses of the member.
  PLAYER: "/member/player",
  // Weekly group classes the member can book.
  CLASSES: "/member/classes",
  // Coaches the member can book.
  TRAINERS: "/member/trainers",
  // Profile and booking page of one coach; the value is the numeric identifier of the coach in the backend.
  TRAINER_DETAIL: "/member/trainers/:trainerId",
  // Coaching sessions the member booked, split into upcoming and history.
  MY_SESSIONS: "/member/my-sessions",
  // Personalized nutrition plan of the member with the daily targets and the message of the specialist.
  MY_NUTRITION: "/member/nutrition-plan",
  // Nutrition specialists the member can book.
  NUTRITIONISTS: "/member/nutritionists",
  // Profile and plan request page of one nutrition specialist; the value is the numeric identifier of the specialist in the backend.
  NUTRITIONIST_DETAIL: "/member/nutritionists/:nutritionistId",
  // Online shop for supplements and gear.
  SHOP: "/member/shop",
  // Visit history and check-ins at the gym.
  ATTENDANCE: "/member/attendance",
  // Personal details and preferences of the member.
  PROFILE: "/member/profile",
  // Current plan of the member with the renewal card and the facility add-ons.
  MEMBERSHIP: "/member/membership",
  // Membership billing, invoices and payment methods.
  PAYMENTS: "/member/payments",
  // Page Moyasar sends the member back to after a card payment; it verifies the payment with the backend.
  PAYMENT_RESULT: "/member/payments/result",
};

// Build the address of one coach page from the numeric identifier of the coach.
export const buildMemberTrainerPath = (id) =>
  `${MEMBER_ROUTES.TRAINERS}/${encodeURIComponent(id)}`;

// Build the address of the page of one course from its numeric identifier.
export const buildMemberCoursePath = (id) =>
  `${MEMBER_ROUTES.COURSES}/${encodeURIComponent(id)}`;

// Build the address of the player for one course; the course travels in the query string.
export const buildMemberPlayerPath = (courseId) =>
  `${MEMBER_ROUTES.PLAYER}?course=${encodeURIComponent(courseId)}`;

// Build the address of the machine guide with one machine already selected; the machine travels in the query string.
export const buildMachineGuidePath = (machineId) =>
  `${MEMBER_ROUTES.MACHINE_GUIDE}?machine=${encodeURIComponent(machineId)}`;

// Build the address of the payments page for one purchase; the payments page reads the purpose and the identifier from the query string.
// A class booking also names the kind of booking ("full" or "session") and, for one session, its date; a machine video names the machine it belongs to.
// The extra values are added only when they are present, so the links of the older purposes keep their short form.
export const buildCheckoutPath = ({ purpose, id, kind, date, machine }) => {
  let path = `${MEMBER_ROUTES.PAYMENTS}?pay=${encodeURIComponent(purpose)}&id=${encodeURIComponent(id)}`;
  if (kind) path += `&kind=${encodeURIComponent(kind)}`;
  if (date) path += `&date=${encodeURIComponent(date)}`;
  if (machine !== undefined && machine !== null && machine !== "")
    path += `&machine=${encodeURIComponent(machine)}`;
  return path;
};

// Build the address of the payments page for the renewal of a membership; the plan and the number of months travel in the query string.
export const buildRenewalPath = ({ planId, months }) =>
  `${MEMBER_ROUTES.PAYMENTS}?pay=renewal&id=${encodeURIComponent(planId)}&months=${encodeURIComponent(months)}`;

// Build the address of the payments page for the purchase of one facility add-on; the facility travels in the query string.
export const buildFacilityAddonPath = (facilityId) =>
  `${MEMBER_ROUTES.PAYMENTS}?pay=facility_addon&id=${encodeURIComponent(facilityId)}`;

// Build the address of the shop with the orders of the member open; the view travels in the query string.
export const buildShopOrdersPath = () => `${MEMBER_ROUTES.SHOP}?view=orders`;

// Build the address of one nutrition specialist page from the numeric identifier of the specialist.
export const buildMemberNutritionistPath = (id) =>
  `${MEMBER_ROUTES.NUTRITIONISTS}/${encodeURIComponent(id)}`;

// Section anchors inside member pages; the shell scrolls to the section whose id matches the hash after the page opens.
export const MEMBER_ANCHORS = {
  // Digital membership pass card on the profile page.
  DIGITAL_PASS: `${MEMBER_ROUTES.PROFILE}#digital-pass`,
  // Meal and macro tracker on the nutritionists page.
  LOG_MEAL: `${MEMBER_ROUTES.NUTRITIONISTS}#log-meal`,
  // Locker credit card with the top-up controls on the payments page.
  TOP_UP_CREDIT: `${MEMBER_ROUTES.PAYMENTS}#locker-credit`,
};

// Route paths of the private admin area; every admin page and link takes its address from this object.
export const ADMIN_ROUTES = {
  // Root of the admin area; it forwards to the dashboard.
  ROOT: "/admin",
  // Executive overview with live statistics, revenue, busy zones and recent events.
  DASHBOARD: "/admin/dashboard",
  // Membership health report with the items that need attention.
  INSIGHTS: "/admin/insights",
  // Searchable directory of every member.
  MEMBERS: "/admin/members",
  // Coaches and recorded courses.
  TRAINERS_COURSES: "/admin/trainers-courses",
  // Nutrition plans and specialists.
  NUTRITION: "/admin/nutrition",
  // Staff accounts and roles.
  STAFF: "/admin/staff",
  // Products sold in the member shop.
  SHOP_PRODUCTS: "/admin/shop-products",
  // Orders placed in the member shop.
  SHOP_ORDERS: "/admin/shop-orders",
  // Hours worked by trainers.
  TRAINER_HOURS: "/admin/trainer-hours",
  // New signups waiting for approval.
  REGISTRATIONS: "/admin/registrations",
  // Quick search of one member by any identifier.
  MEMBER_LOOKUP: "/admin/member-lookup",
  // Machines and their QR codes.
  MACHINES_QR: "/admin/machines-qr",
  // Zones, capacity and live occupancy.
  FACILITIES: "/admin/facilities",
  // Group class timetable.
  CLASSES: "/admin/classes",
  // Payments, refunds and balances.
  FINANCE: "/admin/finance",
  // Downloadable business reports.
  REPORTS: "/admin/reports",
  // ZATCA e-invoicing: switch, tax details, invoice log and go-live steps.
  ZATCA: "/admin/zatca",
  // Editable texts and media of the public website.
  SITE_CONTENT: "/admin/site-content",
  // Facilities and articles shown on the public website.
  FACILITIES_ARTICLES: "/admin/facilities-articles",
  // Membership plans shown on the public website.
  MEMBERSHIP_PLANS: "/admin/membership-plans",
  // Messages sent through the public contact form.
  WEBSITE_INBOX: "/admin/website-inbox",
  // Notification centre of the signed-in staff member.
  NOTIFICATIONS: "/admin/notifications",
  // Queue of staff changes that wait for the approval of an administrator.
  APPROVALS: "/admin/approvals",
  // Log of every change the staff made, newest first.
  STAFF_ACTIVITY: "/admin/staff-activity",
  // Course and coach reviews of members, with the option to remove a published one.
  REVIEWS: "/admin/reviews",
  // System settings of the admin area.
  SETTINGS: "/admin/settings",
};

// Build the address of the member directory with a search text already filled in.
export function buildAdminMembersPath(query = "") {
  // Trim the text so an empty search opens the plain directory.
  const text = query.trim();
  return text
    ? `${ADMIN_ROUTES.MEMBERS}?q=${encodeURIComponent(text)}`
    : ADMIN_ROUTES.MEMBERS;
}

// Build the address of the member lookup desk that finds a member at once: by Iqama number when there is one, otherwise by pass; no identifier gives an empty text.
export function buildAdminMemberLookupPath({ iqama = "", pass = "" } = {}) {
  const iqamaText = String(iqama).trim();
  const passText = String(pass).trim();
  if (iqamaText) return `${ADMIN_ROUTES.MEMBER_LOOKUP}?iqama=${encodeURIComponent(iqamaText)}`;
  if (passText) return `${ADMIN_ROUTES.MEMBER_LOOKUP}?pass=${encodeURIComponent(passText)}`;
  return "";
}

// Route paths of the private coach area; every coach page and link takes its address from this object.
export const COACH_ROUTES = {
  // Root of the coach area; it forwards to the dashboard.
  ROOT: "/coach",
  // Overview with the key figures, the next sessions, today's classes, new students and the earnings.
  DASHBOARD: "/coach/dashboard",
  // Notification centre of the signed-in coach.
  NOTIFICATIONS: "/coach/notifications",
  // Upcoming and past 1-on-1 sessions that members booked with the coach.
  SESSIONS: "/coach/sessions",
  // Weekly hours in which members can book the coach.
  HOURS: "/coach/hours",
  // Recorded courses of the coach.
  COURSES: "/coach/courses",
  // Detail page of one course; the value is the numeric identifier of the course in the backend.
  COURSE_DETAIL: "/coach/courses/:courseId",
  // Members who enrolled in the courses of the coach.
  STUDENTS: "/coach/students",
  // Progress and insights of one student; the value is the numeric identifier of the member in the backend.
  STUDENT_DETAIL: "/coach/students/:memberId",
  // Group classes that the coach teaches.
  CLASSES: "/coach/classes",
  // Machine videos recorded by the coach.
  VIDEOS: "/coach/videos",
  // Reviews that members wrote about the coach.
  REVIEWS: "/coach/reviews",
  // Earnings of the coach from sessions, courses, videos and classes.
  EARNINGS: "/coach/earnings",
  // Public profile and security settings of the coach.
  PROFILE: "/coach/profile",
};

// Build the address of one course page of the coach from the numeric identifier of the course.
export const buildCoachCoursePath = (id) =>
  `${COACH_ROUTES.COURSES}/${encodeURIComponent(id)}`;

// Build the address of one student page of the coach from the numeric identifier of the member.
export const buildCoachStudentPath = (id) =>
  `${COACH_ROUTES.STUDENTS}/${encodeURIComponent(id)}`;

// Route paths of the staff area used by the front desk, the shop manager and the nutritionist.
export const STAFF_ROUTES = {
  // Root of the staff area; it forwards the visitor to the home page of the staff area.
  ROOT: "/staff",
  // Landing page of the staff area, shown after signing in.
  HOME: "/staff/home",
};

// Route paths of the front desk, the work area of the receptionist.
export const DESK_ROUTES = {
  // Root of the front desk; every page below it needs a receptionist session.
  ROOT: "/desk",
  // Home page of the front desk with the counters of the day.
  HOME: "/desk",
  // Entrance: member lookup, first-visit check, check-in and check-out.
  GATE: "/desk/gate",
  // Signups that came from the public website and wait for approval.
  REGISTRATIONS: "/desk/registrations",
  // Form that signs up a person who is standing at the desk.
  WALK_IN: "/desk/walk-in",
  // Directory of members, view only.
  MEMBERS: "/desk/members",
  // Weekly class timetable, view only.
  CLASSES: "/desk/classes",
  // Messages sent through the contact form of the website.
  INBOX: "/desk/inbox",
  // Notification centre of the receptionist.
  NOTIFICATIONS: "/desk/notifications",
  // Account page with the personal details and the two-step verification.
  ACCOUNT: "/desk/account",
};

// Route paths of the shop portal, the work area of the shop manager.
export const SHOP_ROUTES = {
  // Root of the shop portal; every page below it needs a shop manager session.
  ROOT: "/shop",
  // Home page of the shop portal with the figures of the shop.
  HOME: "/shop",
  // Orders of the shop with the fulfilment actions.
  ORDERS: "/shop/orders",
  // Product list of the catalogue.
  PRODUCTS: "/shop/products",
  // Categories of the catalogue.
  CATEGORIES: "/shop/categories",
  // Promo codes of the catalogue.
  PROMOS: "/shop/promos",
  // Notification centre of the shop manager.
  NOTIFICATIONS: "/shop/notifications",
  // Account page with the personal details and the two-step verification.
  ACCOUNT: "/shop/account",
};

// Route paths of the nutrition portal, the work area of the nutritionist.
export const NUTRITION_ROUTES = {
  // Root of the nutrition portal; every page below it needs a nutritionist session.
  ROOT: "/nutrition",
  // Home page of the nutrition portal with the counters of the clients.
  HOME: "/nutrition",
  // List of the clients of the nutritionist.
  CLIENTS: "/nutrition/clients",
  // One client with the plans, the body scans and the meals.
  CLIENT: "/nutrition/clients/:memberId",
  // Notification centre of the nutritionist.
  NOTIFICATIONS: "/nutrition/notifications",
  // Profile page with the public profile and the two-step verification.
  PROFILE: "/nutrition/profile",
};

// Build the address of the page of one client from the id of the member.
export const buildNutritionClientPath = (memberId) =>
  NUTRITION_ROUTES.CLIENT.replace(":memberId", encodeURIComponent(String(memberId)));

// Build the address of the entrance with one member already looked up; the Iqama number or the pass travels in the query string.
export const buildDeskGatePath = ({ iqama, pass } = {}) => {
  const iqamaText = iqama === undefined || iqama === null ? "" : String(iqama).trim();
  const passText = pass === undefined || pass === null ? "" : String(pass).trim();
  if (iqamaText) return `${DESK_ROUTES.GATE}?iqama=${encodeURIComponent(iqamaText)}`;
  if (passText) return `${DESK_ROUTES.GATE}?pass=${encodeURIComponent(passText)}`;
  return DESK_ROUTES.GATE;
};

// Route paths of the owner dashboard: both gyms' numbers (or one branch at a time), read-only.
export const OWNER_ROUTES = {
  // Root of the owner dashboard; every page below it needs the owner's session.
  ROOT: "/owner",
  // Overview: this month, the next 12 months forecast and the branches side by side.
  HOME: "/owner",
  // Joins, renewals, active members and how members use the gym.
  MEMBERS: "/owner/members",
  // Revenue per month with the forecast and where it comes from.
  REVENUE: "/owner/revenue",
  // Staff numbers, who is on shift and everyone's hours from clock-in and clock-out.
  STAFF: "/owner/staff",
  // Notification centre of the owner.
  NOTIFICATIONS: "/owner/notifications",
  // Password and two-step verification.
  ACCOUNT: "/owner/account",
};
