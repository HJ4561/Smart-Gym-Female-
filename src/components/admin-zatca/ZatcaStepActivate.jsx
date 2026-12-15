// Import shared pieces.
import Button from '../ui/Button';
import ConfirmStep from '../admin-shared/ConfirmStep';
// Import texts.
import { adminZatcaText } from '../../data/admin/zatca';

// Step 6: activate the device and make a test sale. The device then issues every invoice and the current device is archived, so the step asks first.
export default function ZatcaStepActivate({ goLive, onOpenInvoices }) {
  // Read the texts of the step.
  const { question, confirmLabel, cancelLabel, openLabel, testSale, openInvoicesLabel } = adminZatcaText.setup.goLive.activate;

  // Render the explanation, then the question while it is open or the buttons.
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-xs text-muted">{testSale}</p>
      {goLive.activateOpen ? (
        <ConfirmStep question={question} confirmLabel={confirmLabel} cancelLabel={cancelLabel} busy={goLive.busy} onConfirm={goLive.activate} onCancel={goLive.closeActivate} />
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" disabled={goLive.busy} onClick={goLive.openActivate} className="uppercase tracking-wide">
            {openLabel}
          </Button>
          <Button type="button" size="sm" variant="light" onClick={onOpenInvoices} className="uppercase tracking-wide">
            {openInvoicesLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
