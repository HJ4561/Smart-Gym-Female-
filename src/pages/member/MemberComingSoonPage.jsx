// Import router helpers and icons.
import { useLocation } from 'react-router-dom';
import { MdConstruction } from 'react-icons/md';
// Import the SEO helper and shared pieces.
import Seo from '../../components/layout/Seo';
import Button from '../../components/ui/Button';
import PanelCard from '../../components/member-shared/PanelCard';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import data and constants.
import { MEMBER_NAV_LINKS } from '../../data/member/navigation';
import { memberLayoutText } from '../../data/member/layout';
import { MEMBER_ROUTES } from '../../constants/routes';
import { t as tr } from '../../i18n/translate';

// Neutral page shown for member sections whose design is not added yet; it keeps every sidebar link working.
export default function MemberComingSoonPage() {
  // Find the sidebar entry of the current address to read its name and description; detail pages such as a coach profile belong to their section.
  const { pathname } = useLocation();
  const entry = MEMBER_NAV_LINKS.find((link) => pathname === link.to || pathname.startsWith(`${link.to}/`));
  const isDetail = Boolean(entry) && pathname !== entry.to;
  const label = (isDetail ? entry.detailLabel : entry?.label) ?? tr('This page');
  const description = (isDetail ? entry.detailDescription : entry?.description) ?? '';

  // Render the header and a short explanation.
  return (
    <>
      <Seo title={label} noindex />
      <MemberPageHeader
        title={`${label} ${memberLayoutText.placeholder.titleSuffix}`}
        highlight={memberLayoutText.placeholder.titleSuffix}
        description={description}
      />
      <PanelCard className="mt-4 flex flex-col items-center gap-3 py-8 text-center">
        <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-gold-soft text-2xl text-gold-dark">
          {entry?.icon ? <entry.icon /> : <MdConstruction />}
        </span>
        <Button to={MEMBER_ROUTES.DASHBOARD} size="sm">
          {memberLayoutText.placeholder.action}
        </Button>
      </PanelCard>
    </>
  );
}
