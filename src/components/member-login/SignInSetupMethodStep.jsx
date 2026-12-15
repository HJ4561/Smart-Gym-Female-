// Import shared pieces.
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import FormAlert from '../ui/FormAlert';
import MethodChoice from '../two-factor/MethodChoice';
// Import texts.
import { twoFactorText } from '../../data/member/twoFactor';

// Step of the sign-in card where a staff account that must use 2-step verification chooses how it receives codes.
// "setup" is the state of the forced set-up and "onBack" returns to the email and password.
export default function SignInSetupMethodStep({ setup, onBack }) {
  // Read the texts of the step.
  const { setupMethod: text, backLabel } = twoFactorText.signIn;

  // Render the choices, the message and the buttons.
  return (
    <div className="mt-4 flex flex-col gap-2.5">
      <MethodChoice value={setup.method} onChange={setup.setMethod} options={setup.options} canUse={setup.canUse} disabled={setup.choosing} />
      <FormAlert status={setup.serverError ? 'error' : 'idle'} message={setup.serverError} />
      <Button type="button" size="sm" autoFocus disabled={setup.choosing} onClick={setup.continueSetup} className="w-full" icon={setup.choosing ? <Spinner className="size-3.5" /> : undefined}>
        {setup.choosing ? text.continuingLabel : text.continueLabel}
      </Button>
      <button type="button" onClick={onBack} className="text-[11px] font-bold text-gold-deep hover:underline">
        {backLabel}
      </button>
    </div>
  );
}
