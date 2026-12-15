// Import the router link and the location hook.
import { Link, useLocation } from "react-router-dom";
// Import the helper that scrolls to a section and the shared item style.
import { scrollToHash } from "../../utils/scrollToHash";
import { topbarMenuItemClass } from "../../constants/topbarStyles";

// One row of a top bar dropdown that opens a member page, or a section of a page when the address carries a hash.
export default function TopbarMenuLink({ to, icon: Icon, label, onSelect }) {
  // Read the current address to know whether the member is already on the target page.
  const location = useLocation();

  // Close the menu and, when the target section is on the page that is already open, scroll to it because no navigation effect will run.
  const handleClick = () => {
    onSelect();
    const [path, hash] = to.split("#");
    if (hash && location.pathname === path && location.hash === `#${hash}`)
      scrollToHash(`#${hash}`);
  };

  // Render the link as a menu item.
  return (
    <Link
      to={to}
      role="menuitem"
      onClick={handleClick}
      className={topbarMenuItemClass}
    >
      <Icon aria-hidden="true" className="size-4 shrink-0 text-gold-dark" />
      {label}
    </Link>
  );
}
