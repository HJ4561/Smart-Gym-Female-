// Import shared pieces.
import Seo from '../../components/layout/Seo';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the lookup sections.
import LookupForm from '../../components/admin-member-lookup/LookupForm';
import LookupBody from '../../components/admin-member-lookup/LookupBody';
// Import hooks and texts.
import { useMemberLookup } from '../../hooks/useMemberLookup';
import { useLookupFromAddress } from '../../hooks/useLookupFromAddress';
import { adminMemberLookupText } from '../../data/admin/memberLookup';
import { t as tr } from '../../i18n/translate';

// Reception desk: find a member by Iqama number or scanned pass, verify the membership, check the member in and out and run quick actions.
export default function AdminMemberLookupPage() {
  // Read the texts of the header.
  const { header } = adminMemberLookupText;
  // Get the state and actions of the desk; the desk starts empty and sends no request on opening, unless the address names a member to find.
  const lookup = useMemberLookup();
  // A link from another page (the member file) can carry the Iqama number or the pass of the member to find.
  const { clear: handleClear, linkedText } = useLookupFromAddress(lookup);

  // Render the header, the form, the result of the last action and the state area.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Member lookup")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-member-lookup-title" className="print:hidden" />
      <LookupForm linkedText={linkedText} recent={lookup.recent} onLookup={lookup.lookup} canClear={lookup.status !== 'idle'} onClear={handleClear} />
      <div className="print:hidden">
        <FormAlert status={lookup.notice.status} message={lookup.notice.message} />
      </div>
      <LookupBody lookup={lookup} />
    </div>
  );
}
