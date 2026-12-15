// Import shared pieces.
import FormAlert from '../ui/FormAlert';
// Import the cards.
import ZatcaSellerForm from './ZatcaSellerForm';
import ZatcaLogoCard from './ZatcaLogoCard';
// Import the hook.
import { useZatcaSettings } from '../../hooks/useZatcaSettings';

// Business details tab: the seller details that are printed on every invoice and the logo that is printed on receipts.
// "zatca" is the result of useZatcaStatus; every answer of a settings call replaces its status.
export default function ZatcaDetailsTab({ zatca, canEdit }) {
  const { status, applyStatus } = zatca;
  // Own the seller form and the logo.
  const setup = useZatcaSettings({ status, applyStatus });

  // Render the notice and the two cards.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <FormAlert status={setup.notice.status} message={setup.notice.message} />
      <ZatcaSellerForm setup={setup} lockedFields={status.lockedFields} canEdit={canEdit} />
      <ZatcaLogoCard logoUrl={status.logoUrl} canEdit={canEdit} setup={setup} />
    </div>
  );
}
