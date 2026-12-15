// Import shared pieces.
import Seo from '../../components/layout/Seo';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the lookup sections shared with the admin area.
import LookupForm from '../../components/admin-member-lookup/LookupForm';
import LookupBody from '../../components/admin-member-lookup/LookupBody';
// Import hooks, texts and module keys.
import { useMemberLookup } from '../../hooks/useMemberLookup';
import { useLookupFromAddress } from '../../hooks/useLookupFromAddress';
import { useDeskAccess } from '../../hooks/useDeskAccess';
import { deskGateText } from '../../data/desk/gate';
import { DESK_MODULES } from '../../constants/deskModules';
import { t as tr } from '../../i18n/translate';

// Entrance of the front desk: find a member by Iqama number or scanned pass, confirm the identity on the first visit and check the member in and out.
// The quick actions that change memberships are not part of the front desk.
export default function DeskGatePage() {
  // Read the texts of the header and the modules of the receptionist.
  const { header, registrationsTo } = deskGateText;
  const { has } = useDeskAccess();
  // Own the lookup and connect it to the address, so a link from the home page can open a member directly.
  const lookup = useMemberLookup();
  const { clear, linkedText } = useLookupFromAddress(lookup);

  // Render the header, the form, the result of the last action and the state area.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Entrance")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="desk-gate-title" className="print:hidden" />
      <LookupForm linkedText={linkedText} recent={lookup.recent} onLookup={lookup.lookup} canClear={lookup.status !== 'idle'} onClear={clear} />
      <div className="print:hidden">
        <FormAlert status={lookup.notice.status} message={lookup.notice.message} />
      </div>
      <LookupBody lookup={lookup} showActions={false} pendingLink={{ to: registrationsTo, show: has(DESK_MODULES.REGISTRATIONS) }} />
    </div>
  );
}
