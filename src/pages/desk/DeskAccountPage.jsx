// Import shared pieces.
import Seo from '../../components/layout/Seo';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import SecurityCard from '../../components/member-profile/SecurityCard';
// Import the details card, texts.
import DeskAccountCard from '../../components/desk-account/DeskAccountCard';
import { deskPagesText } from '../../data/desk/pages';
import { t as tr } from '../../i18n/translate';

// Profile & Security of the front desk: the read-only details of the receptionist and the two-step verification card.
export default function DeskAccountPage() {
  // Read the texts of the header.
  const { account: header } = deskPagesText;

  // Render the header, the details and the security card.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Profile & Security")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="desk-account-title" />
      <DeskAccountCard />
      <SecurityCard />
    </div>
  );
}
