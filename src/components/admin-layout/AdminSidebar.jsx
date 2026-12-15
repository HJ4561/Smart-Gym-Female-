// Import router primitives and icons.
import { Link, NavLink } from "react-router-dom";
import { MdClose, MdArrowBack } from "react-icons/md";
// Import shared pieces.
import BrandLogo from "../layout/BrandLogo";
import AdminApiStatusCard from "./AdminApiStatusCard";
import SidebarCollapseButton from "../layout/SidebarCollapseButton";
// Import data, constants and helpers.
import { ADMIN_NAV_GROUPS } from "../../data/admin/navigation";
import { adminLayoutText } from "../../data/admin/layout";
import { ROUTES } from "../../constants/routes";
import { cn } from "../../utils/cn";

// Style a sidebar link: a gold highlight with slightly rounded corners for the current page and a soft hover for the others; the collapsed sidebar centres the icon.
const getNavLinkClass = (collapsed) => ({ isActive }) =>
  cn(
    "relative flex items-center gap-2.5 rounded-md px-3.5 py-2 text-xs transition-colors motion-reduce:transition-none",
    collapsed && "lg:justify-center lg:px-0",
    isActive
      ? "bg-gold font-bold text-charcoal shadow-gold"
      : "font-semibold text-white/65 hover:bg-white/10 hover:text-white",
  );

// Dark navigation panel of the admin area; it is fixed on large screens and slides in as a drawer on small ones.
export default function AdminSidebar({ open, onClose, api, activity, pending, collapsed = false, onToggleCollapsed }) {
  // Style function of the links for the current width of the sidebar.
  const navLinkClass = getNavLinkClass(collapsed);

  // Render the panel with the brand, the grouped links and the footer.
  return (
    <aside
      id="admin-sidebar"
      aria-label={adminLayoutText.navLabel}
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-56 print:hidden flex-col justify-between gap-3 rounded-r-3xl bg-charcoal px-3 py-4 text-white shadow-hero transition-[transform,visibility,width] duration-300 motion-reduce:transition-none lg:z-30 lg:translate-x-0",
        collapsed && "lg:w-[4.5rem]",
        open ? "translate-x-0" : "max-lg:invisible max-lg:-translate-x-full",
      )}
    >
      {/* Round button on the edge that collapses the sidebar to icons on large screens. */}
      <SidebarCollapseButton
        collapsed={collapsed}
        onToggle={onToggleCollapsed}
        controls="admin-sidebar"
        expandLabel={adminLayoutText.expandSidebarLabel}
        collapseLabel={adminLayoutText.collapseSidebarLabel}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-2">
        {/* Brand block with the close button that only exists on small screens. */}
        <div className={cn("flex items-start justify-between gap-2 px-2", collapsed && "lg:justify-center lg:px-0")}>
          <div className="flex flex-col">
            <BrandLogo light compact={collapsed} />
            <span className={cn("-mt-1 text-[10px] font-bold uppercase tracking-wider text-gold", collapsed && "lg:hidden")}>
              {adminLayoutText.portalLabel}
            </span>
          </div>
          <button
            type="button"
            aria-label={adminLayoutText.closeMenuLabel}
            onClick={onClose}
            className="grid size-7 place-items-center rounded-full bg-white/10 text-white lg:hidden"
          >
            <MdClose aria-hidden="true" />
          </button>
        </div>

        {/* Navigation sections; the list scrolls on short screens. */}
        <nav
          aria-label={adminLayoutText.navLabel}
          className="scrollbar-none -mr-1 min-h-0 flex-1 overflow-y-auto pr-1"
        >
          <div className="flex flex-col gap-2.5">
            {ADMIN_NAV_GROUPS.map((group) => (
              <section
                key={group.label}
                aria-label={group.label}
                className={cn(collapsed && "lg:border-t lg:border-white/10 lg:pt-2 lg:first:border-t-0 lg:first:pt-0")}
              >
                <h2 className={cn("px-3.5 pb-1 text-[9px] font-bold uppercase tracking-wider text-white/40", collapsed && "lg:hidden")}>
                  {group.label}
                </h2>
                <ul className="flex flex-col gap-0.5">
                  {group.links.map(({ label, to, icon: Icon, activityKey, pendingKey }) => {
                    // Number of new items of this section; a link without a key never has a badge.
                    const activityCount = activityKey ? (activity?.[activityKey] ?? 0) : 0;
                    // Number of requests that wait for a decision on this link; it takes the place of the activity count.
                    const pendingCount = pendingKey ? (pending?.[pendingKey] ?? 0) : 0;
                    const count = pendingCount || activityCount;
                    const badgeLabel = pendingCount ? adminLayoutText.pendingBadgeLabel(count) : adminLayoutText.activityBadgeLabel(count);
                    return (
                      <li key={to}>
                        <NavLink
                          to={to}
                          onClick={onClose}
                          className={navLinkClass}
                          title={collapsed ? label : undefined}
                        >
                          {({ isActive }) => (
                            <>
                              <Icon
                                aria-hidden="true"
                                className="size-[18px] shrink-0"
                              />
                              <span className={cn(collapsed && "lg:sr-only")}>{label}</span>
                              {count > 0 && (
                                <span
                                  role="img"
                                  aria-label={badgeLabel}
                                  className={cn(
                                    "ml-auto inline-grid min-w-4 place-items-center rounded-full px-1 text-[9px] font-extrabold leading-4",
                                    isActive ? "bg-charcoal text-gold" : "bg-gold text-charcoal",
                                    collapsed && "lg:absolute lg:right-3 lg:top-1.5 lg:size-2 lg:min-w-0 lg:overflow-hidden lg:p-0 lg:text-[0px]",
                                  )}
                                >
                                  {count > 99 ? adminLayoutText.activityCap : count}
                                </span>
                              )}
                            </>
                          )}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </nav>
      </div>

      {/* Footer with the API health card and the exit link. */}
      <div className="flex flex-col gap-2">
        <AdminApiStatusCard api={api} collapsed={collapsed} />
        <div className={cn("px-1 text-[11px] font-semibold text-white/65", collapsed && "lg:flex lg:justify-center")}>
          <Link
            to={ROUTES.HOME}
            className="inline-flex items-center gap-1 hover:text-gold"
            title={collapsed ? adminLayoutText.websiteLabel : undefined}
          >
            <MdArrowBack aria-hidden="true" className="size-3.5" />
            <span className={cn(collapsed && "lg:sr-only")}>{adminLayoutText.websiteLabel}</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}
