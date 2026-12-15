// Import shared pieces.
import FormAlert from '../ui/FormAlert';
import Spinner from '../ui/Spinner';
import PanelCard from '../member-shared/PanelCard';
// Import the lookup sections and the texts.
import LookupResult from './LookupResult';
import LookupPending from './LookupPending';
import { adminMemberLookupText } from '../../data/admin/memberLookup';

// Card with an icon and a short explanation, used for the calm states of the desk.
function StateCard({ icon: Icon, title, text }) {
  return (
    <PanelCard className="flex flex-col items-center gap-2 py-8 text-center">
      <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-gold-soft text-2xl text-gold-dark">
        <Icon />
      </span>
      {title && <h2 className="text-sm font-extrabold">{title}</h2>}
      <p className="max-w-sm text-[11px] text-muted sm:text-xs">{text}</p>
    </PanelCard>
  );
}

// Area below the form: the hint, a spinner, the three result states, the error line or the member that was found.
// The front desk hides the quick actions and may redirect or hide the link to the registrations.
export default function LookupBody({ lookup, showActions = true, pendingLink = {} }) {
  // Read the texts of the states.
  const { states } = adminMemberLookupText;

  if (lookup.status === 'idle') return <StateCard icon={states.hintIcon} text={states.hint} />;
  // A running inquiry keeps the layout steady with a spinner.
  if (lookup.status === 'loading') {
    return (
      <PanelCard className="flex items-center justify-center gap-2 py-8 text-xs text-muted">
        <Spinner className="size-4 text-gold" />
        {states.loading}
      </PanelCard>
    );
  }
  if (lookup.status === 'notFound') return <StateCard icon={states.notFoundIcon} title={states.notFoundTitle} text={states.notFoundText} />;
  if (lookup.status === 'pending') return <LookupPending registration={lookup.registration} linkTo={pendingLink.to} showLink={pendingLink.show ?? true} />;
  if (lookup.status === 'error') return <FormAlert status="error" message={states.errorText} />;
  return <LookupResult lookup={lookup} showActions={showActions} />;
}

