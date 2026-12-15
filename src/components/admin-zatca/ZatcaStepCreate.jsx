// Import shared pieces.
import Button from '../ui/Button';
// Import texts.
import { adminZatcaText } from '../../data/admin/zatca';

// Step 3: create the device. This is the call that starts the connection: it makes the private key and the certificate request.
export default function ZatcaStepCreate({ goLive }) {
  // Read the texts of the step.
  const { backLabel, create } = adminZatcaText.setup.goLive;

  // Render the explanation and the buttons.
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-xs text-muted">{create.text}</p>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant="light" disabled={goLive.busy} onClick={() => goLive.setStage(2)} className="uppercase tracking-wide">
          {backLabel}
        </Button>
        <Button type="button" size="sm" disabled={goLive.busy || !goLive.canStart} onClick={goLive.start} className="uppercase tracking-wide">
          {goLive.busy ? adminZatcaText.workingLabel : create.buttonLabel}
        </Button>
      </div>
    </div>
  );
}
