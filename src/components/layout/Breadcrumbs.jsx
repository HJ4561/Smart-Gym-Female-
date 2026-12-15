// Import router primitives and the separator icon.
import { Link, useLocation } from 'react-router-dom';
import { MdChevronRight } from 'react-icons/md';
// Import the trail builder, the texts and the class merging helper.
import { buildBreadcrumbs } from '../../utils/breadcrumbs';
import { breadcrumbText } from '../../data/breadcrumbs';
import { cn } from '../../utils/cn';

// Small trail at the top of every member and admin page, such as "Member > Trainers > Details".
export default function Breadcrumbs({ area, className }) {
  // Build the trail for the current address.
  const { pathname } = useLocation();
  const items = buildBreadcrumbs(area, pathname);

  // Show nothing for an address that has no known page.
  if (items.length === 0) return null;

  // Render the ordered list; the last item is the current page and is not a link.
  return (
    <nav aria-label={breadcrumbText.navLabel} className={cn('mb-2 print:hidden', className)}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[10px] font-semibold text-muted sm:text-[11px]">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1">
              {isLast ? (
                <span aria-current="page" className="truncate font-bold text-charcoal">
                  {item.label}
                </span>
              ) : (
                <>
                  <Link to={item.to} className="truncate transition-colors duration-200 hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
                    {item.label}
                  </Link>
                  <MdChevronRight aria-hidden="true" className="size-3 shrink-0" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
