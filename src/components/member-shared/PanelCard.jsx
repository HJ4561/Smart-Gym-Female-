// Import the class merging helper.
import { cn } from '../../utils/cn';

// White rounded surface that holds a block of member content; the tint prop switches to the soft cream surface.
export default function PanelCard({ as: Tag = 'div', tinted = false, className, children, ...props }) {
  // Render the requested element with the shared compact card styling.
  return (
    <Tag
      className={cn('min-w-0 rounded-2xl p-3.5 shadow-card transition-shadow duration-200 hover:shadow-card-hover sm:p-4', tinted ? 'bg-alabaster' : 'bg-white', className)}
      {...props}
    >
      {children}
    </Tag>
  );
}
