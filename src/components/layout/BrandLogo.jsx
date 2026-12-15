// Import the router link.
import { Link } from 'react-router-dom';
// Import the logo variant designed for light backgrounds.
import logoDark from '../../assets/images/brand/logo-dark.svg';
// Import the logo variant designed for dark backgrounds.
import logoLight from '../../assets/images/brand/logo-light.svg';
// Import the home route constant.
import { ROUTES } from '../../constants/routes';
// Import the brand configuration.
import { siteConfig } from '../../config/siteConfig';
// Import the class merging helper.
import { cn } from '../../utils/cn';

// Official SMARTGYM logo that links back to the home page; the compact form keeps only the square mark and is used by the collapsed sidebar.
export default function BrandLogo({ light = false, compact = false, className }) {
  // Render a link that always returns visitors to the home page.
  return (
    <Link to={ROUTES.HOME} aria-label={`${siteConfig.brandName} home`} className={cn('inline-flex items-center', compact && 'lg:w-9 lg:overflow-hidden', className)}>
      {/* Pick the logo variant that stays readable on the current background. */}
      <img src={light ? logoLight : logoDark} alt="" width="184" height="54" className="h-9 w-auto" />
    </Link>
  );
}
