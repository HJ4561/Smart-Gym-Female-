// Import router primitives and icons.
import { Link, NavLink } from "react-router-dom";
import { MdLogout, MdClose, MdArrowBack } from "react-icons/md";
// Import shared pieces.
import BrandLogo from "../layout/BrandLogo";
import FacilityStatusCard from "./FacilityStatusCard";
import SidebarCollapseButton from "../layout/SidebarCollapseButton";
// Import data, hooks, constants and helpers.
import { MEMBER_NAV_LINKS } from "../../data/member/navigation";
import { memberLayoutText } from "../../data/member/layout";
import { useLogoutConfirm } from "../../hooks/useLogoutConfirm";
import LogoutConfirmDialog from "../shared/LogoutConfirmDialog";
import { ROUTES } from "../../constants/routes";
import { cn } from "../../utils/cn";

// Style a sidebar link: a gold highlight with slightly rounded corners for the current page and a soft hover for the others; the collapsed sidebar centres the icon.
const getNavLinkClass = (collapsed) => ({ isActive }) =>
  cn(
    "flex items-center gap-2.5 rounded-md px-3.5 py-2 text-xs transition-colors motion-reduce:transition-none",
    collapsed && "lg:justify-center lg:px-0",
    isActive
      ? "bg-gold font-bold text-charcoal shadow-gold"
      : "font-semibold text-white/65 hover:bg-white/10 hover:text-white",
  );

// Dark navigation panel of the member area; it is fixed on large screens and slides in as a drawer on small ones.
export default function MemberSidebar({ open, onClose, facility, collapsed = false, onToggleCollapsed }) {
  // Style function of the links for the current width of the sidebar.
  const navLinkClass = getNavLinkClass(collapsed);
  // Function that signs the member out.
  const { requestLogout, dialogProps } = useLogoutConfirm();

  // Render the panel with the brand, the links and the footer.
  return (
    <aside
      id="member-sidebar"
      aria-label={memberLayoutText.navLabel}
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-56 flex-col justify-between gap-4 rounded-r-3xl bg-charcoal px-3 py-4 text-white shadow-hero transition-[transform,visibility,width] duration-300 motion-reduce:transition-none lg:z-30 lg:translate-x-0",
        collapsed && "lg:w-[4.5rem]",
        open ? "translate-x-0" : "max-lg:invisible max-lg:-translate-x-full",
      )}
    >
      {/* Round button on the edge that collapses the sidebar to icons on large screens. */}
      <SidebarCollapseButton
        collapsed={collapsed}
        onToggle={onToggleCollapsed}
        controls="member-sidebar"
        expandLabel={memberLayoutText.expandSidebarLabel}
        collapseLabel={memberLayoutText.collapseSidebarLabel}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-4">
        {/* Brand block with the close button that only exists on small screens. */}
        <div className={cn("flex items-start justify-between gap-2 px-2", collapsed && "lg:justify-center lg:px-0")}>
          <div className="flex flex-col">
            <BrandLogo light compact={collapsed} />
            <span className={cn("-mt-1 text-[10px] font-bold uppercase tracking-wider text-white/50", collapsed && "lg:hidden")}>
              {memberLayoutText.portalLabel}
            </span>
          </div>
          <button
            type="button"
            aria-label={memberLayoutText.closeMenuLabel}
            onClick={onClose}
            className="grid size-7 place-items-center rounded-full bg-white/10 text-white lg:hidden"
          >
            <MdClose aria-hidden="true" />
          </button>
        </div>

        {/* Navigation links; the list scrolls on very short screens. */}
        <nav
          aria-label={memberLayoutText.navLabel}
          className="scrollbar-none -mr-1 min-h-0 flex-1 overflow-y-auto pr-1"
        >
          <ul className="flex flex-col gap-0.5">
            {MEMBER_NAV_LINKS.map(({ label, to, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  onClick={onClose}
                  className={navLinkClass}
                  title={collapsed ? label : undefined}
                >
                  <Icon aria-hidden="true" className="size-[18px] shrink-0" />
                  <span className={cn(collapsed && "lg:sr-only")}>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Footer with the facility card and the exit links. */}
      <div className="flex flex-col gap-2">
        <FacilityStatusCard facility={facility.data} collapsed={collapsed} />
        <div
          className={cn(
            "flex items-center justify-between gap-2 px-1 text-[11px] font-semibold text-white/65",
            collapsed && "lg:flex-col lg:justify-center lg:gap-3",
          )}
        >
          <Link
            to={ROUTES.HOME}
            className="inline-flex items-center gap-1 hover:text-gold"
            title={collapsed ? memberLayoutText.websiteLabel : undefined}
          >
            <MdArrowBack aria-hidden="true" className="size-3.5" />
            <span className={cn(collapsed && "lg:sr-only")}>{memberLayoutText.websiteLabel}</span>
          </Link>
          <button
            type="button"
            onClick={requestLogout}
            className="inline-flex items-center gap-1 hover:text-gold"
            title={collapsed ? memberLayoutText.logoutLabel : undefined}
          >
            <MdLogout aria-hidden="true" className="size-3.5" />
            <span className={cn(collapsed && "lg:sr-only")}>{memberLayoutText.logoutLabel}</span>
          </button>
        </div>
      </div>

      {/* Confirmation dialog of the sign out button. */}
      <LogoutConfirmDialog {...dialogProps} />
    </aside>
  );
}
