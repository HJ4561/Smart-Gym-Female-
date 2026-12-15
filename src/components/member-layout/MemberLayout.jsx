// Import React helpers.
import { Suspense, useEffect, useState } from 'react';
// Import the outlet that renders the active member page.
import { Outlet } from 'react-router-dom';
// Import the shell pieces.
import MemberSidebar from './MemberSidebar';
import MemberTopbar from './MemberTopbar';
import ScrollToTop from '../layout/ScrollToTop';
import Spinner from '../ui/Spinner';
import Breadcrumbs from '../layout/Breadcrumbs';
// Import the provider, hook and texts.
import MemberNotificationsProvider from '../../context/MemberNotificationsProvider';
import { CalmMotionContext } from '../../context/CalmMotionContext';
import { useFacilityStatus } from '../../hooks/useFacilityStatus';
import { useMemberProfileSync } from '../../hooks/useMemberProfileSync';
import { useSidebarCollapsed } from '../../hooks/useSidebarCollapsed';
import { memberLayoutText } from '../../data/member/layout';
import { cn } from '../../utils/cn';

// Media query that matches the width where the sidebar is always visible.
const DESKTOP_QUERY = '(min-width: 1024px)';

// Key under which the browser remembers whether the desktop sidebar is collapsed.
const COLLAPSED_STORAGE_KEY = 'smartgym.member.sidebarCollapsed';

// Frame of every member page: sidebar, top bar and the page content.
export default function MemberLayout() {
  // Keep the plan label and the pass id of the stored member in step with the real membership.
  useMemberProfileSync();
  // Track whether the drawer is open on small screens.
  const [menuOpen, setMenuOpen] = useState(false);
  // Load the facility status, keep it fresh and share it between the sidebar, the top bar and the pages.
  const facility = useFacilityStatus();
  // Remember whether the desktop sidebar is collapsed to icons.
  const { collapsed, toggle: toggleCollapsed } = useSidebarCollapsed(COLLAPSED_STORAGE_KEY);

  // Close the drawer with the Escape key and when the screen grows to the desktop size.
  useEffect(() => {
    // Nothing to listen to while the drawer is closed.
    if (!menuOpen) return undefined;

    // Close the drawer when the member presses Escape.
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    // Close the drawer when the sidebar becomes permanently visible.
    const handleResize = (event) => {
      if (event.matches) setMenuOpen(false);
    };

    // Register both listeners.
    const mediaQuery = window.matchMedia(DESKTOP_QUERY);
    document.addEventListener('keydown', handleKeyDown);
    mediaQuery.addEventListener('change', handleResize);

    // Remove both listeners when the drawer closes or the layout unmounts.
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      mediaQuery.removeEventListener('change', handleResize);
    };
  }, [menuOpen]);

  // Render the shell around the page content.
  return (
    <MemberNotificationsProvider>
      {/* Every page of the member area enters with the calm, short rise. */}
      <CalmMotionContext.Provider value>
      <div className="relative min-h-screen">
        <ScrollToTop />
        <MemberSidebar
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          facility={facility}
          collapsed={collapsed}
          onToggleCollapsed={toggleCollapsed}
        />
        {/* Dimmed backdrop behind the drawer; it only exists on small screens while the drawer is open. */}
        {menuOpen && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={memberLayoutText.closeMenuLabel}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-40 bg-charcoal/50 lg:hidden"
          />
        )}
        <div className={cn('transition-[padding] duration-300 motion-reduce:transition-none', collapsed ? 'lg:pl-[4.5rem]' : 'lg:pl-56')}>
          <MemberTopbar onMenuClick={() => setMenuOpen((value) => !value)} menuOpen={menuOpen} facility={facility.data} />
          <main id="member-main" className="px-4 pb-8 pt-4 sm:px-6 sm:pt-5">
            <div className="member-content">
              <Breadcrumbs area="member" />
              {/* The shell stays on screen while the chunk of a page is downloading. */}
              <Suspense
                fallback={
                  <div className="grid min-h-[40vh] place-items-center text-gold">
                    <Spinner className="size-7" />
                  </div>
                }
              >
                <Outlet context={{ facility: facility.data }} />
              </Suspense>
            </div>
          </main>
        </div>
      </div>
      </CalmMotionContext.Provider>
    </MemberNotificationsProvider>
  );
}
