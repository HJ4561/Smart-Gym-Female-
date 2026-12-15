// Import shared pieces.
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
// Import hooks, helpers and texts.
import { useDeskAccess } from '../../hooks/useDeskAccess';
import { formatPrice } from '../../utils/formatPrice';
import { formatCalendarDate } from '../../utils/formatTimeRemaining';
import { buildDeskGatePath } from '../../constants/routes';
import { DESK_MODULES } from '../../constants/deskModules';
import { deskWalkInText } from '../../data/desk/walkIn';

// One labelled value of the card.
function Fact({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{label}</dt>
      <dd className="mt-0.5 break-words text-xs font-semibold">{children}</dd>
    </div>
  );
}

// Card shown after a walk-in was added: the new member, the pass, the validity and the amount, with a shortcut to check the member in.
// The shortcut opens the entrance when that module is ticked and the member has an Iqama number.
export default function WalkInSuccess({ result, iqama, onAddAnother }) {
  // Read the texts and the modules of the receptionist.
  const { success: text, quote } = deskWalkInText;
  const { icon: SuccessIcon, checkInIcon: CheckInIcon, addAnotherIcon: AddIcon, labels } = text;
  const { has } = useDeskAccess();
  const { member, membership } = result;
  const validity = membership.startDate && membership.expiryDate ? text.validRange(formatCalendarDate(membership.startDate), formatCalendarDate(membership.expiryDate)) : '';

  // Render the confirmation, the facts and the actions.
  return (
    <PanelCard className="flex flex-col gap-3" role="status">
      <div className="flex items-center gap-2.5">
        <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-gold-soft text-2xl text-gold-dark">
          <SuccessIcon />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-extrabold">{text.title}</h2>
          <p className="text-[11px] text-muted">{result.detail || text.fallbackDetail}</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Fact label={labels.name}>{member.fullName}</Fact>
        <Fact label={labels.email}>{member.email}</Fact>
        {membership.passId && <Fact label={labels.pass}>{membership.passId}</Fact>}
        {validity && <Fact label={labels.plan}>{validity}</Fact>}
        {result.amount !== null && (
          <Fact label={labels.amount}>
            {quote.currency} {formatPrice(result.amount)}
          </Fact>
        )}
        {result.payment && <Fact label={labels.payment}>{result.payment}</Fact>}
      </dl>
      <div className="flex flex-wrap gap-2">
        {has(DESK_MODULES.GATE) && iqama && (
          <Button to={buildDeskGatePath({ iqama })} size="sm" icon={<CheckInIcon aria-hidden="true" className="size-4" />}>
            {text.checkInLabel}
          </Button>
        )}
        <Button type="button" size="sm" variant="light" onClick={onAddAnother} icon={<AddIcon aria-hidden="true" className="size-4" />}>
          {text.addAnotherLabel}
        </Button>
      </div>
    </PanelCard>
  );
}
