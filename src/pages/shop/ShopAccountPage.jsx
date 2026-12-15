// Import shared pieces.
import Seo from '../../components/layout/Seo';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import SecurityCard from '../../components/member-profile/SecurityCard';
import StaffAccountCard from '../../components/staff-shell/StaffAccountCard';
// Import the texts.
import { shopAccountText, shopPagesText } from '../../data/shop/pages';
import { t as tr } from '../../i18n/translate';

// Profile & Security of the shop portal: the read-only details of the shop manager and the two-step verification card.
export default function ShopAccountPage() {
  // Read the texts of the header.
  const { account: header } = shopPagesText;

  // Render the header, the details and the security card.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Profile & Security")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="shop-account-title" />
      <StaffAccountCard text={shopAccountText} />
      <SecurityCard />
    </div>
  );
}
