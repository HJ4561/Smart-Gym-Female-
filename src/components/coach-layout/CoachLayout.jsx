// Import React helpers.
import { Suspense, useEffect, useState } from 'react';
// Import the outlet that renders the active coach page.
import { Outlet } from 'react-router-dom';
// Import the shell pieces.
import CoachSidebar from './CoachSidebar';
import CoachTopbar from './CoachTopbar';
import ScrollToTop from '../layout/ScrollToTop';
import Spinner from '../ui/Spinner';
// Import the notification provider, the loader of the coach notifications, the hook, the context and the texts.
import MemberNotificationsProvider from '../../context/MemberNotificationsProvider';
import { getCoachNotifications } from '../../api/memberNotifications.api';
import { useSidebarCollapsed } from '../../hooks/useSidebarCollapsed';
import { CalmMotionContext } from '../../context/CalmMotionContext';
import { coachLayoutText } from '../../data/coach/layout';
import { cn } from '../../utils/cn';

// Media query that matches the width where the sidebar is always visible.
const DESKTOP_QUERY = '(min-width: 1024px)';

// Key under which the browser remembers whether the desktop sidebar is collapsed.
const COLLAPSED_STORAGE_KEY = 'smartgym.coach.sidebarCollapsed';

// Frame of every coach page: sidebar, top bar and the page content.
export default function CoachLayout() {
  // Track whether the drawer is open on small screens.
  const [menuOpen, setMenuOpen] = useState(false);
  // Remember whether the desktop sidebar is collapsed to icons.
  const { collapsed, toggle: toggleCollapsed } = useSidebarCollapsed(COLLAPSED_STORAGE_KEY);

  // Close the drawer with the Escape key and when the screen grows to the desktop size.
  useEffect(() => {
    // Nothing to listen to while the drawer is closed.
    if (!menuOpen) return undefined;

    // Close the drawer when the coach presses Escape.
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
    // The notifications are loaded once for the whole coach area and shared by the bell, the sidebar badge and the notification centre.
    <MemberNotificationsProvider loader={getCoachNotifications}>
      {/* Every page of the coach area enters with the calm, short rise. */}
      <CalmMotionContext.Provider value>
        <div className="relative min-h-screen">
          <ScrollToTop />
          <CoachSidebar
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            collapsed={collapsed}
            onToggleCollapsed={toggleCollapsed}
          />
          {/* Dimmed backdrop behind the drawer; it only exists on small screens while the drawer is open. */}
          {menuOpen && (
            <button
              type="button"
              tabIndex={-1}
              aria-label={coachLayoutText.closeMenuLabel}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-40 bg-charcoal/50 lg:hidden"
            />
          )}
          <div
            className={cn(
              'transition-[padding] duration-300 motion-reduce:transition-none print:pl-0',
              collapsed ? 'lg:pl-[4.5rem]' : 'lg:pl-56',
            )}
          >
            <CoachTopbar onMenuClick={() => setMenuOpen((value) => !value)} menuOpen={menuOpen} />
            <main id="coach-main" className="px-4 pb-8 pt-4 sm:px-6 sm:pt-5">
              <div className="mx-auto w-full max-w-7xl">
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
