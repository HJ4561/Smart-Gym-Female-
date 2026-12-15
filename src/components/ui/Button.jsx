// Import the router link used for internal navigation.
import { Link } from 'react-router-dom';
// Import the class merging helper.
import { cn } from '../../utils/cn';

// Shared base styles that every button variant receives.
const baseStyles =
  'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg font-bold whitespace-nowrap transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60';

// Visual variants defined by the design system.
const variants = {
  // Gold fill with charcoal text, used for primary actions.
  primary: 'bg-gold text-charcoal hover:-translate-y-0.5 hover:shadow-gold',
  // Charcoal fill with white text, used for secondary actions.
  dark: 'bg-charcoal text-white hover:-translate-y-0.5 hover:bg-black',
  // Soft cream fill for tertiary actions.
  soft: 'bg-gold-soft text-charcoal hover:bg-gold',
  // Transparent outline used on dark backgrounds.
  outline: 'border border-white/40 text-white hover:bg-white/10',
  // White fill used inside gold banners.
  light: 'bg-white text-charcoal hover:-translate-y-0.5 hover:shadow-card-hover',
};

// Compact size scale so controls never feel oversized.
const sizes = {
  // Extra small control for dense areas such as tables and cards.
  xs: 'h-7 px-3 text-[11px]',
  // Small control used inside cards.
  sm: 'h-8 px-3.5 text-xs',
  // Default compact control.
  md: 'h-9 px-4 text-xs sm:text-sm',
};

// Polymorphic button that renders a router Link, an external anchor or a native button.
export default function Button({
  // Visual style of the button.
  variant = 'primary',
  // Size of the button.
  size = 'md',
  // Internal route to navigate to (renders a router Link).
  to,
  // External URL to open (renders an anchor).
  href,
  // Optional trailing icon element.
  icon,
  // Extra classes for layout adjustments.
  className,
  // Button label content.
  children,
  // Remaining native attributes such as onClick or type.
  ...props
}) {
  // Merge base, variant, size and custom classes into a single string.
  const classes = cn(baseStyles, variants[variant], sizes[size], className);
  // Build the inner content with the optional trailing icon.
  const content = (
    <>
      {children}
      {icon}
    </>
  );

  // Render an internal router link when a route is provided.
  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  // Render a safe external anchor when a URL is provided.
  if (href) {
    // Only add the new-tab behaviour for real http links, not tel: or mailto: links.
    const isWeb = href.startsWith('http');
    return (
      <a
        href={href}
        className={classes}
        {...(isWeb ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...props}
      >
        {content}
      </a>
    );
  }

  // Fall back to a native button element for actions such as form submission.
  return (
    <button className={classes} {...props}>
      {content}
    </button>
  );
}
