// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import MemberActionPanel from '../admin-members/MemberActionPanel';
import MemberSummary from './MemberSummary';
import AccessPanel from './AccessPanel';
import LookupActions from './LookupActions';
// Import texts and helpers.
import { adminMemberLookupText } from '../../data/admin/memberLookup';
import { getAccessState } from '../../utils/buildLookupModel';

// Card with everything the desk needs about one member: profile, access decision, check-in card and, unless they are hidden, the quick actions with their panel.
// The front desk hides the quick actions because they change memberships, which only an admin does.
export default function LookupResult({ lookup, showActions = true }) {
  // Read the member and the access decision, which only follows the answer of the backend.
  const { model } = lookup;
  const state = getAccessState(model);
  const granted = adminMemberLookupText.access[state].granted;
  const { actions, panelKind } = lookup;
  const member = { id: model.member.id, fullName: model.member.fullName, email: model.member.email, phone: model.member.phone };

  // Render the card; the check-in card restarts for every member because the key changes with the member.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="relative flex flex-col gap-4 overflow-hidden pt-5 print:shadow-none">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-gold" />
        <div className="grid gap-4 lg:grid-cols-2">
          <MemberSummary model={model} state={state} granted={granted} canCopyIqama={lookup.typed.kind === 'iqama'} onCopyIqama={lookup.copyIqama} />
          <AccessPanel key={model.member.id} model={model} state={state} lookup={lookup} />
        </div>
        {showActions && (
          <div className="flex flex-col gap-3 border-t border-gold-soft/70 pt-3">
            <LookupActions model={model} state={state} busy={actions.busyKind !== ''} activeKind={panelKind} onToggle={lookup.togglePanel} />
            {panelKind && <MemberActionPanel key={panelKind} member={member} kind={panelKind} busyKind={actions.busyKind} error={actions.error} fieldErrors={actions.fieldErrors} onRun={actions.run} onCancel={lookup.closePanel} />}
          </div>
        )}
      </PanelCard>
    </Reveal>
  );
}
