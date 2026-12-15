// Import shared pieces.
import Seo from '../../components/layout/Seo';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the sections of the page.
import WalkInForm from '../../components/desk-walk-in/WalkInForm';
import WalkInSuccess from '../../components/desk-walk-in/WalkInSuccess';
// Import the hook and the texts.
import { useWalkInForm } from '../../hooks/useWalkInForm';
import { deskWalkInText } from '../../data/desk/walkIn';
import { t as tr } from '../../i18n/translate';

// Walk-in page of the front desk: signs up a person who stands at the desk, takes the payment there and shows the new member with a shortcut to check them in.
export default function DeskWalkInPage() {
  // Read the texts of the header and own the form.
  const { header } = deskWalkInText;
  const walkIn = useWalkInForm();

  // Render the header, then the success card or the form.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Add a walk-in")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="desk-walk-in-title" />
      {walkIn.created ? <WalkInSuccess result={walkIn.created.result} iqama={walkIn.created.iqama} onAddAnother={walkIn.reset} /> : <WalkInForm walkIn={walkIn} />}
    </div>
  );
}
