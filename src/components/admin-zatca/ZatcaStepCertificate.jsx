// Import shared pieces.
import Button from '../ui/Button';
// Import texts.
import { adminZatcaText } from '../../data/admin/zatca';

// Button that gets the production certificate once every compliance check has passed; it is shown next to the checks.
export default function ZatcaStepCertificate({ goLive }) {
  // Render the button.
  return (
    <Button type="button" size="sm" disabled={goLive.busy} onClick={goLive.getCertificate} className="uppercase tracking-wide">
      {goLive.busy ? adminZatcaText.workingLabel : adminZatcaText.setup.goLive.checks.certificateLabel}
    </Button>
  );
}
