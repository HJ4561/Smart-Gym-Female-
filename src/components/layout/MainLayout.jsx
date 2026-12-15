// Import the outlet that renders the active page.
import { Outlet, useLocation } from "react-router-dom";
// Import the layout pieces.
import Navbar from "./Navbar";
import Footer from "./Footer";
import ScrollToTop from "./ScrollToTop";
import ScrollTopButton from "./ScrollTopButton";
import WhatsAppButton from "./WhatsAppButton";
// Import the companion character that follows the visitor across every page.
import Mascot from "../mascot/Mascot";

// Shared page frame that wraps every route with the header and footer.
export default function MainLayout() {
  // Read the current route so the footer can be rebuilt, and its entrance animation can play again, on every page.
  const { pathname } = useLocation();
  // Render the scroll handler, header, page content, footer, the floating action buttons and the mascot.
  return (
    <div className="relative flex min-h-screen flex-col">
      <ScrollToTop />
      <Navbar />
      {/* Main landmark that holds the page content. */}
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer key={pathname} />
      {/* Fixed stack in the bottom-right corner: the scroll-to-top button sits above the WhatsApp button, which never moves. The gap keeps the scroll-to-top button clear of the pulsing rings of the WhatsApp button, which are almost faded out by the time they reach it, and the wrapper ignores pointer events so the gap never blocks the page. */}
      <div className="floating-actions pointer-events-none z-50 flex flex-col items-center gap-5 print:hidden sm:gap-6">
        <ScrollTopButton />
        <WhatsAppButton />
      </div>
      {/* Guide mascot; it is positioned inside this relative frame, so it scrolls with the page, and it never blocks clicks. */}
      <Mascot />
    </div>
  );
}
