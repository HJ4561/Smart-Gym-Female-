// Import router primitives and icons.
import { NavLink } from 'react-router-dom';
import { MdClose, MdLogout } from 'react-icons/md';
// Import shared pieces.
import BrandLogo from '../layout/BrandLogo';
import SidebarCollapseButton from '../layout/SidebarCollapseButton';
// Import data, hooks and helpers.
import { COACH_NAV_LINKS } from '../../data/coach/navigation';
import { coachLayoutText } from '../../data/coach/layout';
import { useLogoutConfirm } from '../../hooks/useLogoutConfirm';
import LogoutConfirmDialog from '../shared/LogoutConfirmDialog';
import { useMemberNotifications } from '../../hooks/useMemberNotifications';
import { cn } from '../../utils/cn';

// Style a sidebar link: a gold highlight with slightly rounded corners for the current page and a soft hover for the others; the collapsed sidebar centres the icon.
const getNavLinkClass = (collapsed) => ({ isActive }) =>
  cn(
    'relative flex items-center gap-2.5 rounded-md px-3.5 py-2 text-xs transition-colors motion-reduce:transition-none',
    collapsed && 'lg:justify-center lg:px-0',
    isActive ? 'bg-gold font-bold text-charcoal shadow-gold' : 'font-semibold text-white/65 hover:bg-white/10 hover:text-white',
  );

// Dark navigation panel of the coach area; it is fixed on large screens and slides in as a drawer on small ones.
export default function CoachSidebar({ open, onClose, collapsed = false, onToggleCollapsed }) {
  // Style function of the links for the current width of the sidebar.
  const navLinkClass = getNavLinkClass(collapsed);
  // Function that signs the coach out.
  const { requestLogout, dialogProps } = useLogoutConfirm();
  // Number of unread notifications, shown on the notifications link.
  const { unreadCount } = useMemberNotifications();

  // Render the panel with the brand, the links and the footer.
  return (
    <aside
      id="coach-sidebar"
      aria-label={coachLayoutText.navLabel}
      className={cn(
        'fixed inset-y-0 left-0 z-50 flex w-56 print:hidden flex-col justify-between gap-3 rounded-r-3xl bg-charcoal px-3 py-4 text-white shadow-hero transition-[transform,visibility,width] duration-300 motion-reduce:transition-none lg:z-30 lg:translate-x-0',
        collapsed && 'lg:w-[4.5rem]',
        open ? 'translate-x-0' : 'max-lg:invisible max-lg:-translate-x-full',
      )}
    >
      {/* Round button on the edge that collapses the sidebar to icons on large screens. */}
      <SidebarCollapseButton
        collapsed={collapsed}
        onToggle={onToggleCollapsed}
        controls="coach-sidebar"
        expandLabel={coachLayoutText.expandSidebarLabel}
        collapseLabel={coachLayoutText.collapseSidebarLabel}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        {/* Brand block with the close button that only exists on small screens. */}
        <div className={cn('flex items-start justify-between gap-2 px-2', collapsed && 'lg:justify-center lg:px-0')}>
          <div className="flex flex-col">
            <BrandLogo light compact={collapsed} />
            <span className={cn('-mt-1 text-[10px] font-bold uppercase tracking-wider text-gold', collapsed && 'lg:hidden')}>
              {coachLayoutText.portalLabel}
            </span>
          </div>
          <button
            type="button"
            aria-label={coachLayoutText.closeMenuLabel}
            onClick={onClose}
            className="grid size-7 place-items-center rounded-full bg-white/10 text-white lg:hidden"
          >
            <MdClose aria-hidden="true" />
          </button>
        </div>

        {/* Navigation links; the list scrolls on short screens. */}
        <nav aria-label={coachLayoutText.navLabel} className="scrollbar-none -mr-1 min-h-0 flex-1 overflow-y-auto pr-1">
          <ul className="flex flex-col gap-0.5">
            {COACH_NAV_LINKS.map(({ label, to, icon: Icon, end, unreadBadge }) => {
              // Only the notifications link carries a badge, and only while something is unread.
              const count = unreadBadge ? unreadCount : 0;
              return (
                <li key={to}>
                  <NavLink to={to} end={end} onClick={onClose} className={navLinkClass} title={collapsed ? label : undefined}>
                    {({ isActive }) => (
                      <>
                        <Icon aria-hidden="true" className="size-[18px] shrink-0" />
                        <span className={cn(collapsed && 'lg:sr-only')}>{label}</span>
                        {count > 0 && (
                          <span
                            role="img"
                            aria-label={coachLayoutText.unreadBadgeLabel(count)}
                            className={cn(
                              'ml-auto inline-grid min-w-4 place-items-center rounded-full px-1 text-[9px] font-extrabold leading-4',
                              isActive ? 'bg-charcoal text-gold' : 'bg-gold text-charcoal',
                              collapsed && 'lg:absolute lg:right-3 lg:top-1.5 lg:size-2 lg:min-w-0 lg:overflow-hidden lg:p-0 lg:text-[0px]',
                            )}
                          >
                            {count > 99 ? coachLayoutText.unreadCap : count}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Footer with the sign-out button. */}
      <div className={cn('px-1 text-[11px] font-semibold text-white/65', collapsed && 'lg:flex lg:justify-center')}>
        <button
          type="button"
          onClick={requestLogout}
          className="inline-flex items-center gap-1 hover:text-gold"
          title={collapsed ? coachLayoutText.signOutLabel : undefined}
        >
          <MdLogout aria-hidden="true" className="size-3.5" />
          <span className={cn(collapsed && 'lg:sr-only')}>{coachLayoutText.signOutLabel}</span>
        </button>
      </div>

      {/* Confirmation dialog of the sign out button. */}
      <LogoutConfirmDialog {...dialogProps} />
    </aside>
  );
}
