// Import React helpers.
import { Suspense, useEffect, useState } from "react";
// Import the outlet that renders the active admin page.
import { Outlet, useLocation } from "react-router-dom";
// Import the shell pieces.
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";
import ScrollToTop from "../layout/ScrollToTop";
import Spinner from "../ui/Spinner";
import Breadcrumbs from "../layout/Breadcrumbs";
// Import the notification provider, the loader of the admin notifications, the hook and texts.
import MemberNotificationsProvider from "../../context/MemberNotificationsProvider";
import { getAdminNotifications } from "../../api/memberNotifications.api";
import { useAdminShell } from "../../hooks/useAdminShell";
import { useSidebarCollapsed } from "../../hooks/useSidebarCollapsed";
import { CalmMotionContext } from "../../context/CalmMotionContext";
import { adminLayoutText } from "../../data/admin/layout";
import { ADMIN_NAV_LINKS } from "../../data/admin/navigation";
import { cn } from "../../utils/cn";

// Media query that matches the width where the sidebar is always visible.
const DESKTOP_QUERY = "(min-width: 1024px)";

// Key under which the browser remembers whether the desktop sidebar is collapsed.
const COLLAPSED_STORAGE_KEY = "smartgym.admin.sidebarCollapsed";

// Frame of every admin page: sidebar, top bar and the page content.
export default function AdminLayout() {
  // Track whether the drawer is open on small screens.
  const [menuOpen, setMenuOpen] = useState(false);
  // Load the shell data once and share it between the sidebar and the top bar.
  const { data: shell, markSeen } = useAdminShell();
  // The sidebar link of the page that is open decides which activity count counts as seen.
  const { pathname } = useLocation();
  const activityKey = ADMIN_NAV_LINKS.find((link) => link.activityKey && (pathname === link.to || pathname.startsWith(`${link.to}/`)))?.activityKey;
  const activityCount = activityKey ? (shell?.activity?.[activityKey] ?? 0) : 0;
  // Remember whether the desktop sidebar is collapsed to icons.
  const { collapsed, toggle: toggleCollapsed } = useSidebarCollapsed(COLLAPSED_STORAGE_KEY);

  // Mark the open section as seen when its page opens and whenever new items arrive for it while the page stays open.
  useEffect(() => {
    if (activityKey && activityCount > 0) markSeen(activityKey);
  }, [activityKey, activityCount, markSeen]);

  // Close the drawer with the Escape key and when the screen grows to the desktop size.
  useEffect(() => {
    // Nothing to listen to while the drawer is closed.
    if (!menuOpen) return undefined;

    // Close the drawer when the administrator presses Escape.
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    // Close the drawer when the sidebar becomes permanently visible.
    const handleResize = (event) => {
      if (event.matches) setMenuOpen(false);
    };

    // Register both listeners.
    const mediaQuery = window.matchMedia(DESKTOP_QUERY);
    document.addEventListener("keydown", handleKeyDown);
    mediaQuery.addEventListener("change", handleResize);

    // Remove both listeners when the drawer closes or the layout unmounts.
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      mediaQuery.removeEventListener("change", handleResize);
    };
  }, [menuOpen]);

  // Render the shell around the page content.
  return (
    // The notifications are loaded once for the whole admin area and shared by the bell and the notification centre.
    <MemberNotificationsProvider loader={getAdminNotifications}>
      {/* Every page of the admin area enters with the calm, short rise. */}
      <CalmMotionContext.Provider value>
        <div className="relative min-h-screen">
          <ScrollToTop />
          <AdminSidebar
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            api={shell?.api}
            activity={shell?.activity}
            pending={shell?.pending}
            collapsed={collapsed}
            onToggleCollapsed={toggleCollapsed}
          />
          {/* Dimmed backdrop behind the drawer; it only exists on small screens while the drawer is open. */}
          {menuOpen && (
            <button
              type="button"
              tabIndex={-1}
              aria-label={adminLayoutText.closeMenuLabel}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-40 bg-charcoal/50 lg:hidden"
            />
          )}
          <div
            className={cn(
              "transition-[padding] duration-300 motion-reduce:transition-none print:pl-0",
              collapsed ? "lg:pl-[4.5rem]" : "lg:pl-56",
            )}
          >
            <AdminTopbar
              onMenuClick={() => setMenuOpen((value) => !value)}
              menuOpen={menuOpen}
              shell={shell}
            />
            <main id="admin-main" className="px-4 pb-8 pt-4 sm:px-6 sm:pt-5">
              <div className="mx-auto w-full max-w-7xl">
                <Breadcrumbs area="admin" />
                {/* The shell stays on screen while the chunk of a page is downloading. */}
                <Suspense
                  fallback={
                    <div className="grid min-h-[40vh] place-items-center text-gold">
                      <Spinner className="size-7" />
                    </div>
                  }
                >
                  <Outlet />
                </Suspense>
              </div>
            </main>
          </div>
        </div>
      </CalmMotionContext.Provider>
    </MemberNotificationsProvider>
  );
}
