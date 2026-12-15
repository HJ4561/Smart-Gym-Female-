// Import shared pieces.
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
// Import texts.
import { adminMemberLookupText } from '../../data/admin/memberLookup';

// Card for a person whose signup is not approved yet: there is no membership, and a link leads to the registrations.
// The page that owns the card can name another address for the link, or hide it when its user may not open the registrations.
export default function LookupPending({ registration, linkTo, showLink = true }) {
  // Read the texts and the icon of the card.
  const { pendingTitle, pendingText, pendingNamed, pendingIcon: PendingIcon, pendingLinkLabel, pendingTo } = adminMemberLookupText.states;
  const name = typeof registration?.full_name === 'string' ? registration.full_name.trim() : '';

  // Render the icon, the explanation and the link.
  return (
    <PanelCard className="flex flex-col items-center gap-2 py-8 text-center">
      <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-gold-soft text-2xl text-gold-dark">
        <PendingIcon />
      </span>
      <h2 className="text-sm font-extrabold">{pendingTitle}</h2>
      <p className="max-w-sm text-[11px] text-muted sm:text-xs">{name ? pendingNamed(name) : pendingText}</p>
      {showLink && (
        <Button to={linkTo ?? pendingTo} size="sm" variant="dark">
          {pendingLinkLabel}
        </Button>
      )}
    </PanelCard>
  );
}
