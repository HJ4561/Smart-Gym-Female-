// Import the preferences icon.
import { MdTune } from "react-icons/md";
// Import shared pieces.
import TopbarMenuLink from "./TopbarMenuLink";
// Import hooks, data and constants.
import { useDismissibleMenu } from "../../hooks/useDismissibleMenu";
import { memberLayoutText } from "../../data/member/layout";
import {
  topbarButtonClass,
  topbarMenuItemClass,
  topbarPanelClass,
} from "../../constants/topbarStyles";

// Preferences button of the top bar with a dropdown of shortcuts to the pages and sections a member needs most.
export default function QuickActionsMenu() {
  // Own the open state of the dropdown.
  const { open, toggle, close, containerRef } = useDismissibleMenu();
  // Read the texts and the entries of the dropdown.
  const { title, items } = memberLayoutText.quickActions;

  // Render the button and, when open, the dropdown.
  return (
    <div ref={containerRef} className="sm:relative">
      <button
        type="button"
        aria-label={title}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        className={topbarButtonClass}
      >
        <MdTune aria-hidden="true" />
      </button>

      {open && (
        <div className={topbarPanelClass}>
          <p className="border-b border-gold-soft/70 px-3 py-2.5 text-[10px] font-extrabold uppercase tracking-wider text-muted">
            {title}
          </p>
          <ul role="menu" aria-label={title} className="p-1">
            {items.map(({ id, label, icon: Icon, to }) => (
              <li key={id} role="none">
                {to ? (
                  <TopbarMenuLink
                    to={to}
                    icon={Icon}
                    label={label}
                    onSelect={close}
                  />
                ) : (
                  // Entries without a destination are buttons that only close the menu until their feature is connected.
                  <button
                    type="button"
                    role="menuitem"
                    onClick={close}
                    className={topbarMenuItemClass}
                  >
                    <Icon
                      aria-hidden="true"
                      className="size-4 shrink-0 text-gold-dark"
                    />
                    {label}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
