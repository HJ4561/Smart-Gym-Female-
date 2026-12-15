// Import React state and effect hooks for the mobile menu behaviour.
import { useEffect, useState, useSyncExternalStore } from "react";
// Import the router link that knows which route is active.
import { NavLink, useLocation } from "react-router-dom";
// Import the menu icons.
import { MdMenu, MdClose } from "react-icons/md";
// Import shared pieces.
import BrandLogo from "./BrandLogo";
import Container from "../ui/Container";
import Button from "../ui/Button";
import Reveal from "../ui/Reveal";
// Import data and constants.
import { NAV_LINKS } from "../../data/navigation";
import { ROUTES } from "../../constants/routes";
import { useAuthSession } from "../../hooks/useAuthSession";
import { getHomeRoute } from "../../utils/getHomeRoute";
import { cn } from "../../utils/cn";
import LangSwitch from '../ui/LangSwitch';
import { t as tr } from '../../i18n/translate';

// Media query that matches the viewport width where the desktop navigation becomes visible.
const DESKTOP_QUERY = "(min-width: 1024px)";
// Scroll distance in pixels after which the header stops being transparent over the home hero.
const SOLID_HEADER_OFFSET = 24;

// Subscribe to scrolling; React calls this once and removes the listener automatically.
const subscribeToScroll = (onChange) => {
  // A passive listener tells the browser that scrolling is never blocked by this code.
  window.addEventListener("scroll", onChange, { passive: true });
  // Stop listening when the header unmounts.
  return () => window.removeEventListener("scroll", onChange);
};

// Sticky site header with desktop links and a collapsible mobile menu.
export default function Navbar() {
  // Track whether the mobile menu is expanded.
  const [open, setOpen] = useState(false);
  // Read the current route to know whether the cinematic home hero is on screen.
  const { pathname } = useLocation();
  // Read the stored session to know whether the visitor is already signed in.
  const session = useAuthSession();
  // Signed-in visitors go straight to the home page of their role; everyone else goes to the shared sign-in page.
  const accountPath = session
    ? getHomeRoute(session.user)
    : ROUTES.LOGIN;
  // The label follows the same rule.
  const accountLabel = tr(session ? "Dashboard" : "Login");
  // Detect whether the visitor has scrolled away from the top of the page.
  const hasScrolled = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > SOLID_HEADER_OFFSET,
    () => false,
  );
  // The header is transparent only on the home page, at the top, while the mobile menu is closed.
  const overHero = pathname === ROUTES.HOME && !hasScrolled && !open;

  // Close the mobile menu with the Escape key and whenever the viewport grows to desktop size.
  useEffect(() => {
    // Skip all listeners while the menu is closed.
    if (!open) return undefined;

    // Collapse the menu when the visitor presses Escape.
    const handleKeyDown = (event) => {
      // React only to the Escape key.
      if (event.key === "Escape") setOpen(false);
    };

    // Collapse the menu when the viewport reaches the desktop breakpoint.
    const handleResize = (event) => {
      // The desktop navigation is visible, so the mobile panel is no longer needed.
      if (event.matches) setOpen(false);
    };

    // Create the media query list used to detect the desktop breakpoint.
    const mediaQuery = window.matchMedia(DESKTOP_QUERY);
    // Listen for keyboard presses while the menu is open.
    document.addEventListener("keydown", handleKeyDown);
    // Listen for viewport changes across the desktop breakpoint.
    mediaQuery.addEventListener("change", handleResize);

    // Remove both listeners when the menu closes or the component unmounts.
    return () => {
      // Stop listening for keyboard presses.
      document.removeEventListener("keydown", handleKeyDown);
      // Stop listening for viewport changes.
      mediaQuery.removeEventListener("change", handleResize);
    };
  }, [open]);

  // Style a desktop link with an animated underline on hover and a permanent underline when active.
  const desktopLink = ({ isActive }) =>
    cn("nav-link", overHero && "nav-link-light", isActive && "nav-link-active");

  // Style a mobile link as a full-width tappable row.
  const mobileLink = ({ isActive }) =>
    cn(
      "block rounded-xl px-3 py-2 text-sm font-semibold transition-colors",
      isActive
        ? "bg-gold text-charcoal"
        : "text-charcoal/80 hover:bg-gold-soft",
    );

  // Render the elevated header, desktop navigation and the mobile panel.
  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-300 motion-reduce:transition-none",
        overHero
          ? "border-transparent bg-transparent"
          : "border-gold-soft/60 bg-cream/95 shadow-card-hover backdrop-blur",
      )}
    >
      <Container className="flex h-14 items-center justify-between gap-3">
        {/* Logo stays at its natural size and never shrinks on narrow screens. */}
        <Reveal from="left" className="shrink-0">
          <BrandLogo light={overHero} className="shrink-0" />
        </Reveal>

        {/* Desktop navigation, hidden on small screens, with spacing that grows on wider screens. */}
        <Reveal
          as="nav"
          from="down"
          delay={0.1}
          aria-label={tr("Primary")}
          className="hidden items-center gap-5 lg:flex xl:gap-7"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === ROUTES.HOME}
              className={desktopLink}
            >
              {link.label}
            </NavLink>
          ))}
        </Reveal>

        {/* Right side actions: join button on larger screens and the mobile menu toggle. */}
        <Reveal from="right" delay={0.15} className="flex items-center gap-2">
          {/* The login button moves into the mobile panel on the smallest screens to save space. */}
          <LangSwitch />
          <Button
            to={accountPath}
            size="sm"
            variant={overHero ? "outline" : "soft"}
            className={cn(
              "hidden sm:inline-flex",
              overHero &&
                "rounded-sm hover:border-gold hover:bg-gold hover:text-charcoal",
            )}
          >
            {accountLabel}
          </Button>
          {/* The join button moves into the mobile panel on the smallest screens to save space. */}
          <Button
            to={ROUTES.JOIN}
            size="sm"
            variant={overHero ? "outline" : "primary"}
            className={cn(
              "hidden sm:inline-flex",
              overHero &&
                "rounded-sm hover:border-gold hover:bg-gold hover:text-charcoal",
            )}
          >
            {tr("Join Now")}
          </Button>
          <button
            type="button"
            aria-label={open ? tr("Close menu") : tr("Open menu")}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
            className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-charcoal shadow-card lg:hidden"
          >
            {open ? (
              <MdClose aria-hidden="true" />
            ) : (
              <MdMenu aria-hidden="true" />
            )}
          </button>
        </Reveal>
      </Container>

      {/* Mobile navigation panel, only rendered while open and scrollable on very short screens. */}
      {open && (
        <nav
          id="mobile-menu"
          aria-label={tr("Mobile")}
          className="mobile-menu-panel border-t border-gold-soft/60 bg-cream lg:hidden"
        >
          <Container className="flex flex-col gap-1 py-2">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === ROUTES.HOME}
                className={mobileLink}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
            {/* Full-width login button shown only where the header button is hidden. */}
            <Button
              to={accountPath}
              size="md"
              variant="soft"
              className="mt-1 w-full sm:hidden"
              onClick={() => setOpen(false)}
            >
              {accountLabel}
            </Button>
            {/* Full-width join button shown only where the header button is hidden. */}
            <Button
              to={ROUTES.JOIN}
              size="md"
              className="w-full sm:hidden"
              onClick={() => setOpen(false)}
            >
              {tr("Join Now")}
            </Button>
          </Container>
        </nav>
      )}
    </header>
  );
}
