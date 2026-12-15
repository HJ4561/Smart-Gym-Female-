// Import the class merging helper.
import { cn } from '../../utils/cn';

// Centre content and cap its width so every section lines up with the same compact grid.
export default function Container({ as: Tag = 'div', className, children, ...props }) {
  // Render the requested element with consistent horizontal padding and a narrow max width.
  return (
    <Tag className={cn('mx-auto w-full max-w-6xl px-4 sm:px-6', className)} {...props}>
      {children}
    </Tag>
  );
}
