// Import the arrow icons.
import { MdChevronLeft, MdChevronRight } from 'react-icons/md';
// Import the class merging helper.
import { cn } from '../../utils/cn';

// Round button on the edge of the desktop sidebar that collapses it to the icon strip and expands it again.
export default function SidebarCollapseButton({ collapsed, onToggle, controls, expandLabel, collapseLabel, className }) {
  // Pick the arrow and the name that describe what the next press does.
  const Icon = collapsed ? MdChevronRight : MdChevronLeft;
  const label = collapsed ? expandLabel : collapseLabel;

  // Render the button; it only exists on large screens, where the sidebar can be collapsed.
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-expanded={!collapsed}
      aria-controls={controls}
      title={label}
      className={cn(
        'absolute -right-3 top-7 z-10 hidden size-6 place-items-center rounded-full border border-gold/40 bg-white text-charcoal shadow-card transition-colors duration-200 hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold lg:grid',
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
    </button>
  );
}
