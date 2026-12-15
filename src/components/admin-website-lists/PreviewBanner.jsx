// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
// Import texts and routes.
import { adminWebsiteListsText } from '../../data/admin/websiteLists';
import { ROUTES } from '../../constants/routes';

// Find the public route that belongs to the page of a collection: a route with the same key or the same path; the home page otherwise.
function resolvePublicPath(page) {
  const wanted = (page ?? '').toLowerCase();
  const match = wanted ? Object.entries(ROUTES).find(([key, path]) => typeof path === 'string' && (key.toLowerCase() === wanted || path === `/${wanted}`)) : null;
  return match ? match[1] : ROUTES.HOME;
}

// Small line below the list with a link to the public page of the open list; it makes no claim about the content of that page.
export default function PreviewBanner({ page }) {
  // Read the texts and icons of the banner.
  const { icon: Icon, openIcon: OpenIcon, text, buttonLabel } = adminWebsiteListsText.banner;

  // Render the icon, the text and the link; the link opens the public page in a new tab.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <section className="flex flex-col gap-3 rounded-2xl bg-gold-soft/60 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <p className="flex items-center gap-2.5 text-[11px] leading-relaxed sm:text-xs">
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-gold text-base text-charcoal">
            <Icon />
          </span>
          {text}
        </p>
        <Button href={`${window.location.origin}${resolvePublicPath(page)}`} variant="dark" size="sm" icon={<OpenIcon aria-hidden="true" className="size-4" />} className="shrink-0">
          {buttonLabel}
        </Button>
      </section>
    </Reveal>
  );
}
