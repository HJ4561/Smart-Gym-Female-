// Import React helpers for code splitting.
import { lazy, Suspense } from "react";
// Import router primitives.
import { Routes, Route, Navigate } from "react-router-dom";
// Import the shared layout and loader.
import MainLayout from "../components/layout/MainLayout";
import Spinner from "../components/ui/Spinner";
import RedirectKeepQuery from "../components/layout/RedirectKeepQuery";
// Import route constants.
import {
  ROUTES,
  MEMBER_ROUTES,
  ADMIN_ROUTES,
  COACH_ROUTES,
  STAFF_ROUTES,
  NUTRITION_ROUTES,
  OWNER_ROUTES,
  DESK_ROUTES,
  SHOP_ROUTES,
} from "../constants/routes";
import { DESK_MODULES } from "../constants/deskModules";

// Load every page on demand so the first visit downloads less JavaScript.
const HomePage = lazy(() => import("../pages/HomePage"));
const FacilitiesPage = lazy(() => import("../pages/FacilitiesPage"));
const ServicesPage = lazy(() => import("../pages/ServicesPage"));
const MembershipPage = lazy(() => import("../pages/MembershipPage"));
const InsightsPage = lazy(() => import("../pages/InsightsPage"));
const ContactPage = lazy(() => import("../pages/ContactPage"));
const ArticlePage = lazy(() => import("../pages/ArticlePage"));
const JoinPage = lazy(() => import("../pages/JoinPage"));
const PaymentCallbackPage = lazy(() => import("../pages/PaymentCallbackPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));
// Member area: the guard, the shell and the member pages are also loaded on demand.
const MemberGuard = lazy(
  () => import("../components/member-layout/MemberGuard"),
);
const MemberLayout = lazy(
  () => import("../components/member-layout/MemberLayout"),
);
const MemberLoginPage = lazy(() => import("../pages/member/MemberLoginPage"));
const MemberChangePasswordPage = lazy(
  () => import("../pages/member/MemberChangePasswordPage"),
);
const MemberForgotPasswordPage = lazy(
  () => import("../pages/member/MemberForgotPasswordPage"),
);
const MemberResetPasswordPage = lazy(
  () => import("../pages/member/MemberResetPasswordPage"),
);
const MemberDashboardPage = lazy(
  () => import("../pages/member/MemberDashboardPage"),
);
const MemberNotificationsPage = lazy(
  () => import("../pages/member/MemberNotificationsPage"),
);
const MemberMachineGuidePage = lazy(
  () => import("../pages/member/MemberMachineGuidePage"),
);
const MemberCoursesPage = lazy(
  () => import("../pages/member/MemberCoursesPage"),
);
const MemberPlayerPage = lazy(() => import("../pages/member/MemberPlayerPage"));
const MemberCourseDetailPage = lazy(() => import("../pages/member/MemberCourseDetailPage"));
const MemberTrainersPage = lazy(
  () => import("../pages/member/MemberTrainersPage"),
);
const MemberTrainerDetailPage = lazy(
  () => import("../pages/member/MemberTrainerDetailPage"),
);
const MemberMySessionsPage = lazy(
  () => import("../pages/member/MemberMySessionsPage"),
);
const MemberMyNutritionPage = lazy(
  () => import("../pages/member/MemberMyNutritionPage"),
);
const MemberNutritionistsPage = lazy(
  () => import("../pages/member/MemberNutritionistsPage"),
);
const MemberNutritionistDetailPage = lazy(
  () => import("../pages/member/MemberNutritionistDetailPage"),
);
const MemberShopPage = lazy(() => import("../pages/member/MemberShopPage"));
const MemberClassesPage = lazy(
  () => import("../pages/member/MemberClassesPage"),
);
const MemberAttendancePage = lazy(
  () => import("../pages/member/MemberAttendancePage"),
);
const MemberProfilePage = lazy(
  () => import("../pages/member/MemberProfilePage"),
);
const MemberMembershipPage = lazy(
  () => import("../pages/member/MemberMembershipPage"),
);
const MemberPaymentsPage = lazy(
  () => import("../pages/member/MemberPaymentsPage"),
);
const MemberPaymentResultPage = lazy(
  () => import("../pages/member/MemberPaymentResultPage"),
);
const MemberComingSoonPage = lazy(
  () => import("../pages/member/MemberComingSoonPage"),
);
// Admin area: the guard, the shell and the admin pages are loaded on demand as well.
const AdminGuard = lazy(() => import("../components/admin-layout/AdminGuard"));
const AdminLayout = lazy(
  () => import("../components/admin-layout/AdminLayout"),
);
const AdminDashboardPage = lazy(
  () => import("../pages/admin/AdminDashboardPage"),
);
const AdminApprovalsPage = lazy(
  () => import("../pages/admin/AdminApprovalsPage"),
);
const AdminStaffActivityPage = lazy(
  () => import("../pages/admin/AdminStaffActivityPage"),
);
const AdminReviewsPage = lazy(() => import("../pages/admin/AdminReviewsPage"));
const AdminInsightsPage = lazy(
  () => import("../pages/admin/AdminInsightsPage"),
);
const AdminMembersPage = lazy(() => import("../pages/admin/AdminMembersPage"));
const AdminTrainersPage = lazy(
  () => import("../pages/admin/AdminTrainersPage"),
);
const AdminNutritionPage = lazy(
  () => import("../pages/admin/AdminNutritionPage"),
);
const AdminStaffPage = lazy(() => import("../pages/admin/AdminStaffPage"));
const AdminShopProductsPage = lazy(
  () => import("../pages/admin/AdminShopProductsPage"),
);
const AdminShopOrdersPage = lazy(
  () => import("../pages/admin/AdminShopOrdersPage"),
);
const AdminTrainerHoursPage = lazy(
  () => import("../pages/admin/AdminTrainerHoursPage"),
);
const AdminRegistrationsPage = lazy(
  () => import("../pages/admin/AdminRegistrationsPage"),
);
const AdminMemberLookupPage = lazy(
  () => import("../pages/admin/AdminMemberLookupPage"),
);
const AdminMachinesQrPage = lazy(
  () => import("../pages/admin/AdminMachinesQrPage"),
);
const AdminFacilitiesPage = lazy(
  () => import("../pages/admin/AdminFacilitiesPage"),
);
const AdminClassesPage = lazy(() => import("../pages/admin/AdminClassesPage"));
const AdminFinancePage = lazy(() => import("../pages/admin/AdminFinancePage"));
const AdminReportsPage = lazy(() => import("../pages/admin/AdminReportsPage"));
const AdminZatcaPage = lazy(() => import("../pages/admin/AdminZatcaPage"));
const AdminSiteContentPage = lazy(
  () => import("../pages/admin/AdminSiteContentPage"),
);
const AdminWebsiteListsPage = lazy(
  () => import("../pages/admin/AdminWebsiteListsPage"),
);
const AdminPlansPage = lazy(() => import("../pages/admin/AdminPlansPage"));
const AdminInboxPage = lazy(() => import("../pages/admin/AdminInboxPage"));
const AdminSettingsPage = lazy(
  () => import("../pages/admin/AdminSettingsPage"),
);
const AdminNotificationsPage = lazy(
  () => import("../pages/admin/AdminNotificationsPage"),
);
const AdminNotFoundPage = lazy(
  () => import("../pages/admin/AdminNotFoundPage"),
);
// Front desk: the guard, the shell, the module guard and the pages of the receptionist are loaded on demand.
const DeskGuard = lazy(() => import("../components/desk-layout/DeskGuard"));
const DeskLayout = lazy(() => import("../components/desk-layout/DeskLayout"));
const DeskModuleRoute = lazy(() => import("../components/desk-layout/DeskModuleRoute"));
const DeskHomePage = lazy(() => import("../pages/desk/DeskHomePage"));
const DeskGatePage = lazy(() => import("../pages/desk/DeskGatePage"));
const DeskRegistrationsPage = lazy(() => import("../pages/desk/DeskRegistrationsPage"));
const DeskWalkInPage = lazy(() => import("../pages/desk/DeskWalkInPage"));
const DeskMembersPage = lazy(() => import("../pages/desk/DeskMembersPage"));
const DeskClassesPage = lazy(() => import("../pages/desk/DeskClassesPage"));
const DeskInboxPage = lazy(() => import("../pages/desk/DeskInboxPage"));
const DeskNotificationsPage = lazy(() => import("../pages/desk/DeskNotificationsPage"));
const DeskAccountPage = lazy(() => import("../pages/desk/DeskAccountPage"));
// Coach area: the guard, the shell and the coach pages are loaded on demand as well.
// Shop portal: the guard, the shell and the pages of the shop manager are loaded on demand.
const ShopGuard = lazy(() => import("../components/shop-layout/ShopGuard"));
const ShopLayout = lazy(() => import("../components/shop-layout/ShopLayout"));
const ShopHomePage = lazy(() => import("../pages/shop/ShopHomePage"));
const ShopOrdersPage = lazy(() => import("../pages/shop/ShopOrdersPage"));
const ShopProductsPage = lazy(() => import("../pages/shop/ShopProductsPage"));
const ShopCategoriesPage = lazy(() => import("../pages/shop/ShopCategoriesPage"));
const ShopPromosPage = lazy(() => import("../pages/shop/ShopPromosPage"));
const ShopNotificationsPage = lazy(() => import("../pages/shop/ShopNotificationsPage"));
const ShopAccountPage = lazy(() => import("../pages/shop/ShopAccountPage"));

// Nutrition portal: the guard, the shell and the pages of the nutritionist are loaded on demand.
const NutritionGuard = lazy(() => import("../components/nutrition-layout/NutritionGuard"));
const OwnerGuard = lazy(() => import("../components/owner-layout/OwnerGuard"));
const OwnerLayout = lazy(() => import("../components/owner-layout/OwnerLayout"));
const OwnerOverview = lazy(() => import("../pages/owner/OwnerPages").then((m) => ({ default: m.OwnerOverview })));
const OwnerMembers = lazy(() => import("../pages/owner/OwnerPages").then((m) => ({ default: m.OwnerMembers })));
const OwnerRevenue = lazy(() => import("../pages/owner/OwnerPages").then((m) => ({ default: m.OwnerRevenue })));
const OwnerStaff = lazy(() => import("../pages/owner/OwnerPages").then((m) => ({ default: m.OwnerStaff })));
const OwnerNotifications = lazy(() => import("../pages/owner/OwnerPages").then((m) => ({ default: m.OwnerNotifications })));
const OwnerAccount = lazy(() => import("../pages/owner/OwnerPages").then((m) => ({ default: m.OwnerAccount })));
const NutritionLayout = lazy(() => import("../components/nutrition-layout/NutritionLayout"));
const NutritionHomePage = lazy(() => import("../pages/nutrition/NutritionHomePage"));
const NutritionClientsPage = lazy(() => import("../pages/nutrition/NutritionClientsPage"));
const NutritionClientPage = lazy(() => import("../pages/nutrition/NutritionClientPage"));
const NutritionNotificationsPage = lazy(() => import("../pages/nutrition/NutritionNotificationsPage"));
const NutritionProfilePage = lazy(() => import("../pages/nutrition/NutritionProfilePage"));

// Staff area: the guard and the landing page of the front desk, the shop manager and the nutritionist.
const StaffGuard = lazy(() => import("../components/staff-layout/StaffGuard"));
const StaffHomePage = lazy(() => import("../pages/staff/StaffHomePage"));
const CoachGuard = lazy(() => import("../components/coach-layout/CoachGuard"));
const CoachLayout = lazy(
  () => import("../components/coach-layout/CoachLayout"),
);
const CoachDashboardPage = lazy(
  () => import("../pages/coach/CoachDashboardPage"),
);
const CoachNotificationsPage = lazy(
  () => import("../pages/coach/CoachNotificationsPage"),
);
const CoachSessionsPage = lazy(
  () => import("../pages/coach/CoachSessionsPage"),
);
const CoachHoursPage = lazy(() => import("../pages/coach/CoachHoursPage"));
const CoachProfilePage = lazy(() => import("../pages/coach/CoachProfilePage"));
const CoachCoursesPage = lazy(() => import("../pages/coach/CoachCoursesPage"));
const CoachCourseDetailPage = lazy(
  () => import("../pages/coach/CoachCourseDetailPage"),
);
const CoachStudentDetailPage = lazy(
  () => import("../pages/coach/CoachStudentDetailPage"),
);
const CoachStudentsPage = lazy(
  () => import("../pages/coach/CoachStudentsPage"),
);
const CoachClassesPage = lazy(() => import("../pages/coach/CoachClassesPage"));
const CoachVideosPage = lazy(() => import("../pages/coach/CoachVideosPage"));
const CoachReviewsPage = lazy(() => import("../pages/coach/CoachReviewsPage"));
const CoachEarningsPage = lazy(
  () => import("../pages/coach/CoachEarningsPage"),
);

// Minimal fallback displayed while a page chunk is downloading.
function PageLoader() {
  // Centre a spinner inside the available space.
  return (
    <div className="grid min-h-[50vh] place-items-center text-gold">
      <Spinner className="size-7" />
    </div>
  );
}

// Declare every route of the website in one place.
export default function AppRoutes() {
  // Wrap the routes in Suspense so lazy pages can show the loader.
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* The shared sign-in page has its own full-screen layout and serves members, coaches and administrators. */}
        <Route path={ROUTES.LOGIN} element={<MemberLoginPage />} />
        {/* The alias address forwards to the shared sign-in page. */}
        <Route path={ROUTES.LOGIN_ALIAS} element={<Navigate to={ROUTES.LOGIN} replace />} />
        {/* The role specific sign-in addresses of the backend documentation forward to the shared sign-in page. */}
        <Route path={ROUTES.LOGIN_COACH} element={<RedirectKeepQuery to={ROUTES.LOGIN} />} />
        <Route path={ROUTES.LOGIN_STAFF} element={<RedirectKeepQuery to={ROUTES.LOGIN} />} />
        <Route path={ROUTES.LOGIN_ADMIN} element={<RedirectKeepQuery to={ROUTES.LOGIN} />} />
        {/* The forgot-password and reset-password pages are public and have their own full-screen layout. */}
        <Route
          path={MEMBER_ROUTES.FORGOT_PASSWORD}
          element={<MemberForgotPasswordPage />}
        />
        <Route
          path={MEMBER_ROUTES.RESET_PASSWORD}
          element={<MemberResetPasswordPage />}
        />
        {/* The password emails of the backend link to /reset-password (members, coaches, team) and
            /admin/reset-password (admins); both open the reset page with the link's uid and token. */}
        <Route path="/reset-password" element={<RedirectKeepQuery to={MEMBER_ROUTES.RESET_PASSWORD} />} />
        <Route path="/admin/reset-password" element={<RedirectKeepQuery to={MEMBER_ROUTES.RESET_PASSWORD} />} />
        <Route path="/forgot-password" element={<RedirectKeepQuery to={MEMBER_ROUTES.FORGOT_PASSWORD} />} />
        <Route path="/admin/forgot-password" element={<RedirectKeepQuery to={MEMBER_ROUTES.FORGOT_PASSWORD} />} />
        {/* The change-password screen is open to every signed-in user and has its own full-screen layout. */}
        <Route
          path={MEMBER_ROUTES.CHANGE_PASSWORD}
          element={<MemberChangePasswordPage />}
        />
        {/* Machine QR codes carry this address; the visitor is forwarded with the scanned tag and the guard of the target page handles the sign-in. */}
        <Route
          path={MEMBER_ROUTES.MACHINE_QR_LINK}
          element={<RedirectKeepQuery to={MEMBER_ROUTES.MACHINE_GUIDE} />}
        />
        {/* Every other member page requires a session and shares the dashboard shell. */}
        <Route element={<MemberGuard />}>
          <Route element={<MemberLayout />}>
            {/* The bare member address forwards to the dashboard. */}
            <Route
              path={MEMBER_ROUTES.ROOT}
              element={<Navigate to={MEMBER_ROUTES.DASHBOARD} replace />}
            />
            <Route
              path={MEMBER_ROUTES.DASHBOARD}
              element={<MemberDashboardPage />}
            />
            <Route
              path={MEMBER_ROUTES.NOTIFICATIONS}
              element={<MemberNotificationsPage />}
            />
            <Route
              path={MEMBER_ROUTES.MACHINE_GUIDE}
              element={<MemberMachineGuidePage />}
            />
            <Route
              path={MEMBER_ROUTES.COURSES}
              element={<MemberCoursesPage />}
            />
            <Route path={MEMBER_ROUTES.COURSE_DETAIL} element={<MemberCourseDetailPage />} />
            <Route path={MEMBER_ROUTES.PLAYER} element={<MemberPlayerPage />} />
            <Route
              path={MEMBER_ROUTES.TRAINERS}
              element={<MemberTrainersPage />}
            />
            <Route
              path={MEMBER_ROUTES.MY_SESSIONS}
              element={<MemberMySessionsPage />}
            />
            <Route
              path={MEMBER_ROUTES.MY_NUTRITION}
              element={<MemberMyNutritionPage />}
            />
            <Route
              path={MEMBER_ROUTES.NUTRITIONISTS}
              element={<MemberNutritionistsPage />}
            />
            <Route path={MEMBER_ROUTES.SHOP} element={<MemberShopPage />} />
            <Route
              path={MEMBER_ROUTES.CLASSES}
              element={<MemberClassesPage />}
            />
            <Route
              path={MEMBER_ROUTES.ATTENDANCE}
              element={<MemberAttendancePage />}
            />
            <Route
              path={MEMBER_ROUTES.PROFILE}
              element={<MemberProfilePage />}
            />
            <Route
              path={MEMBER_ROUTES.MEMBERSHIP}
              element={<MemberMembershipPage />}
            />
            <Route
              path={MEMBER_ROUTES.PAYMENTS}
              element={<MemberPaymentsPage />}
            />
            {/* Moyasar returns the member here after a card payment; the page verifies the payment with the backend. */}
            <Route
              path={MEMBER_ROUTES.PAYMENT_RESULT}
              element={<MemberPaymentResultPage />}
            />
            {/* The specialist profile page shows one specialist with the plan request panel. */}
            <Route
              path={MEMBER_ROUTES.NUTRITIONIST_DETAIL}
              element={<MemberNutritionistDetailPage />}
            />
            {/* The coach profile page shows one coach with the booking panel. */}
            <Route
              path={MEMBER_ROUTES.TRAINER_DETAIL}
              element={<MemberTrainerDetailPage />}
            />
          </Route>
        </Route>
        {/* Admin pages require an administrator or manager session and share the admin shell. */}
        <Route element={<AdminGuard />}>
          <Route element={<AdminLayout />}>
            {/* The bare admin address forwards to the dashboard. */}
            <Route
              path={ADMIN_ROUTES.ROOT}
              element={<Navigate to={ADMIN_ROUTES.DASHBOARD} replace />}
            />
            <Route
              path={ADMIN_ROUTES.DASHBOARD}
              element={<AdminDashboardPage />}
            />
            <Route
              path={ADMIN_ROUTES.APPROVALS}
              element={<AdminApprovalsPage />}
            />
            <Route
              path={ADMIN_ROUTES.STAFF_ACTIVITY}
              element={<AdminStaffActivityPage />}
            />
            <Route
              path={ADMIN_ROUTES.REVIEWS}
              element={<AdminReviewsPage />}
            />
            <Route
              path={ADMIN_ROUTES.INSIGHTS}
              element={<AdminInsightsPage />}
            />
            <Route path={ADMIN_ROUTES.MEMBERS} element={<AdminMembersPage />} />
            <Route
              path={ADMIN_ROUTES.TRAINERS_COURSES}
              element={<AdminTrainersPage />}
            />
            <Route
              path={ADMIN_ROUTES.NUTRITION}
              element={<AdminNutritionPage />}
            />
            <Route path={ADMIN_ROUTES.STAFF} element={<AdminStaffPage />} />
            <Route
              path={ADMIN_ROUTES.SHOP_PRODUCTS}
              element={<AdminShopProductsPage />}
            />
            <Route
              path={ADMIN_ROUTES.SHOP_ORDERS}
              element={<AdminShopOrdersPage />}
            />
            <Route
              path={ADMIN_ROUTES.TRAINER_HOURS}
              element={<AdminTrainerHoursPage />}
            />
            <Route
              path={ADMIN_ROUTES.REGISTRATIONS}
              element={<AdminRegistrationsPage />}
            />
            <Route
              path={ADMIN_ROUTES.MEMBER_LOOKUP}
              element={<AdminMemberLookupPage />}
            />
            <Route
              path={ADMIN_ROUTES.MACHINES_QR}
              element={<AdminMachinesQrPage />}
            />
            <Route
              path={ADMIN_ROUTES.FACILITIES}
              element={<AdminFacilitiesPage />}
            />
            <Route path={ADMIN_ROUTES.CLASSES} element={<AdminClassesPage />} />
            <Route path={ADMIN_ROUTES.FINANCE} element={<AdminFinancePage />} />
            <Route path={ADMIN_ROUTES.REPORTS} element={<AdminReportsPage />} />
            <Route path={ADMIN_ROUTES.ZATCA} element={<AdminZatcaPage />} />
            <Route
              path={ADMIN_ROUTES.SITE_CONTENT}
              element={<AdminSiteContentPage />}
            />
            <Route
              path={ADMIN_ROUTES.FACILITIES_ARTICLES}
              element={<AdminWebsiteListsPage />}
            />
            <Route
              path={ADMIN_ROUTES.MEMBERSHIP_PLANS}
              element={<AdminPlansPage />}
            />
            <Route
              path={ADMIN_ROUTES.WEBSITE_INBOX}
              element={<AdminInboxPage />}
            />
            <Route
              path={ADMIN_ROUTES.SETTINGS}
              element={<AdminSettingsPage />}
            />
            <Route
              path={ADMIN_ROUTES.NOTIFICATIONS}
              element={<AdminNotificationsPage />}
            />
            {/* An admin address without a page of its own opens the admin "not found" page inside the admin layout. */}
            <Route
              path={`${ADMIN_ROUTES.ROOT}/*`}
              element={<AdminNotFoundPage />}
            />
          </Route>
        </Route>
        {/* Front desk pages require a receptionist session; every module page also needs its module to be ticked. */}
        <Route element={<DeskGuard />}>
          <Route element={<DeskLayout />}>
            <Route path={DESK_ROUTES.HOME} element={<DeskHomePage />} />
            <Route path={DESK_ROUTES.NOTIFICATIONS} element={<DeskNotificationsPage />} />
            <Route path={DESK_ROUTES.ACCOUNT} element={<DeskAccountPage />} />
            <Route element={<DeskModuleRoute module={DESK_MODULES.GATE} />}>
              <Route path={DESK_ROUTES.GATE} element={<DeskGatePage />} />
            </Route>
            <Route element={<DeskModuleRoute module={DESK_MODULES.REGISTRATIONS} />}>
              <Route path={DESK_ROUTES.REGISTRATIONS} element={<DeskRegistrationsPage />} />
            </Route>
            <Route element={<DeskModuleRoute module={DESK_MODULES.WALK_IN} />}>
              <Route path={DESK_ROUTES.WALK_IN} element={<DeskWalkInPage />} />
            </Route>
            <Route element={<DeskModuleRoute module={DESK_MODULES.MEMBERS} />}>
              <Route path={DESK_ROUTES.MEMBERS} element={<DeskMembersPage />} />
            </Route>
            <Route element={<DeskModuleRoute module={DESK_MODULES.CLASSES} />}>
              <Route path={DESK_ROUTES.CLASSES} element={<DeskClassesPage />} />
            </Route>
            <Route element={<DeskModuleRoute module={DESK_MODULES.INBOX} />}>
              <Route path={DESK_ROUTES.INBOX} element={<DeskInboxPage />} />
            </Route>
          </Route>
        </Route>

        {/* Shop portal pages require a shop manager session. */}
        <Route element={<ShopGuard />}>
          <Route element={<ShopLayout />}>
            <Route path={SHOP_ROUTES.HOME} element={<ShopHomePage />} />
            <Route path={SHOP_ROUTES.ORDERS} element={<ShopOrdersPage />} />
            <Route path={SHOP_ROUTES.PRODUCTS} element={<ShopProductsPage />} />
            <Route path={SHOP_ROUTES.CATEGORIES} element={<ShopCategoriesPage />} />
            <Route path={SHOP_ROUTES.PROMOS} element={<ShopPromosPage />} />
            <Route path={SHOP_ROUTES.NOTIFICATIONS} element={<ShopNotificationsPage />} />
            <Route path={SHOP_ROUTES.ACCOUNT} element={<ShopAccountPage />} />
          </Route>
        </Route>

        {/* Nutrition portal pages require a nutritionist session. */}
        {/* Owner dashboard: both gyms' numbers, read-only. */}
        <Route element={<OwnerGuard />}>
          <Route element={<OwnerLayout />}>
            <Route path={OWNER_ROUTES.HOME} element={<OwnerOverview />} />
            <Route path={OWNER_ROUTES.MEMBERS} element={<OwnerMembers />} />
            <Route path={OWNER_ROUTES.REVENUE} element={<OwnerRevenue />} />
            <Route path={OWNER_ROUTES.STAFF} element={<OwnerStaff />} />
            <Route path={OWNER_ROUTES.NOTIFICATIONS} element={<OwnerNotifications />} />
            <Route path={OWNER_ROUTES.ACCOUNT} element={<OwnerAccount />} />
          </Route>
        </Route>
        <Route element={<NutritionGuard />}>
          <Route element={<NutritionLayout />}>
            <Route path={NUTRITION_ROUTES.HOME} element={<NutritionHomePage />} />
            <Route path={NUTRITION_ROUTES.CLIENTS} element={<NutritionClientsPage />} />
            <Route path={NUTRITION_ROUTES.CLIENT} element={<NutritionClientPage />} />
            <Route path={NUTRITION_ROUTES.NOTIFICATIONS} element={<NutritionNotificationsPage />} />
            <Route path={NUTRITION_ROUTES.PROFILE} element={<NutritionProfilePage />} />
          </Route>
        </Route>

        {/* Staff pages require a front desk, shop manager or nutritionist session. */}
        <Route element={<StaffGuard />}>
          <Route path={STAFF_ROUTES.ROOT} element={<Navigate to={STAFF_ROUTES.HOME} replace />} />
          <Route path={STAFF_ROUTES.HOME} element={<StaffHomePage />} />
          {/* A staff address without a page of its own opens the home page of the staff area. */}
          <Route path={`${STAFF_ROUTES.ROOT}/*`} element={<Navigate to={STAFF_ROUTES.HOME} replace />} />
        </Route>
        {/* Coach pages require a coach session and share the coach shell. */}
        <Route element={<CoachGuard />}>
          <Route element={<CoachLayout />}>
            <Route
              path={COACH_ROUTES.ROOT}
              element={<Navigate to={COACH_ROUTES.DASHBOARD} replace />}
            />
            <Route
              path={COACH_ROUTES.DASHBOARD}
              element={<CoachDashboardPage />}
            />
            <Route
              path={COACH_ROUTES.NOTIFICATIONS}
              element={<CoachNotificationsPage />}
            />
            <Route
              path={COACH_ROUTES.SESSIONS}
              element={<CoachSessionsPage />}
            />
            <Route path={COACH_ROUTES.HOURS} element={<CoachHoursPage />} />
            <Route path={COACH_ROUTES.COURSES} element={<CoachCoursesPage />} />
            <Route
              path={COACH_ROUTES.COURSE_DETAIL}
              element={<CoachCourseDetailPage />}
            />
            <Route
              path={COACH_ROUTES.STUDENTS}
              element={<CoachStudentsPage />}
            />
            <Route
              path={COACH_ROUTES.STUDENT_DETAIL}
              element={<CoachStudentDetailPage />}
            />
            <Route path={COACH_ROUTES.CLASSES} element={<CoachClassesPage />} />
            <Route path={COACH_ROUTES.VIDEOS} element={<CoachVideosPage />} />
            <Route path={COACH_ROUTES.REVIEWS} element={<CoachReviewsPage />} />
            <Route
              path={COACH_ROUTES.EARNINGS}
              element={<CoachEarningsPage />}
            />
            <Route path={COACH_ROUTES.PROFILE} element={<CoachProfilePage />} />
          </Route>
        </Route>
        {/* All pages share the header and footer layout. */}
        <Route element={<MainLayout />}>
          <Route path={ROUTES.HOME} element={<HomePage />} />
          <Route path={ROUTES.FACILITIES} element={<FacilitiesPage />} />
          <Route path={ROUTES.SERVICES} element={<ServicesPage />} />
          <Route path={ROUTES.MEMBERSHIP} element={<MembershipPage />} />
          <Route path={ROUTES.INSIGHTS} element={<InsightsPage />} />
          <Route path={ROUTES.CONTACT} element={<ContactPage />} />
          <Route path={ROUTES.ARTICLE} element={<ArticlePage />} />
          <Route path={ROUTES.JOIN} element={<JoinPage />} />
          <Route
            path={ROUTES.PAYMENT_CALLBACK}
            element={<PaymentCallbackPage />}
          />
          {/* Any unknown URL falls back to the 404 page. */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
