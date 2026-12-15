// Import shared pieces.
import Button from '../ui/Button';
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
// Import texts.
import { adminZatcaText } from '../../data/admin/zatca';

// Step 2: enter the one-time code of the Fatoora portal. While the device is a sandbox device the page also shows the test code of the sandbox.
export default function ZatcaStepOtp({ goLive, sandboxCode }) {
  // Read the texts of the step.
  const { otp: step2 } = adminZatcaText.setup.goLive;
  // The hint, with the test code added for the sandbox.
  const hint = sandboxCode ? `${step2.hint} ${step2.sandboxHint(sandboxCode)}` : step2.hint;

  // Save without reloading the page.
  const submit = (event) => {
    event.preventDefault();
    goLive.verifyOtp();
  };

  // Render the field, the hint and the button.
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-2.5">
      <AdminField id="zatca-otp" label={step2.otp} hint={hint} error={goLive.otpError} rule={{ kind: 'digits', maxLength: 12 }} required className="sm:max-w-xs">
        <input type="text" value={goLive.otp} disabled={goLive.busy} onChange={(event) => goLive.setOtp(event.target.value)} className={adminControlClass} />
      </AdminField>
      <div>
        <Button type="submit" size="sm" disabled={goLive.busy}>
          {goLive.busy ? adminZatcaText.workingLabel : step2.buttonLabel}
        </Button>
      </div>
    </form>
  );
}
