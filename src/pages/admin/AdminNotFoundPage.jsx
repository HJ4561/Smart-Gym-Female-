// Import the icons.
import { MdArrowBack, MdFitnessCenter } from 'react-icons/md';
// Import the SEO helper and the shared pieces.
import Seo from '../../components/layout/Seo';
import Button from '../../components/ui/Button';
import HighlightedText from '../../components/ui/HighlightedText';
import PanelCard from '../../components/member-shared/PanelCard';
// Import data and constants.
import { adminNotFoundText } from '../../data/admin/adminNotFound';
import { ADMIN_ROUTES } from '../../constants/routes';

// Page rendered inside the admin layout for every admin address that has no page of its own; the sidebar stays on screen.
export default function AdminNotFoundPage() {
  // Read the texts of the page.
  const { title, highlight, description, action } = adminNotFoundText;

  // Render one centered card with the badge, the heading, the sentence and the button to the dashboard.
  return (
    <div className="flex flex-col gap-3">
      <Seo title={title} noindex />
      <PanelCard as="section" aria-labelledby="admin-not-found-title" className="flex flex-col items-center gap-3 py-10 text-center">
        <span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-gold text-charcoal shadow-gold">
          <MdFitnessCenter className="size-8" />
        </span>
        <h1 id="admin-not-found-title" className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          <HighlightedText text={title} highlight={highlight} />
        </h1>
        <p className="max-w-md text-xs leading-relaxed text-muted sm:text-sm">{description}</p>
        <Button to={ADMIN_ROUTES.DASHBOARD} size="sm" icon={<MdArrowBack aria-hidden="true" className="order-first" />}>
          {action}
        </Button>
      </PanelCard>
    </div>
  );
}
