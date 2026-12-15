// Import icons.
import { MdArrowForward } from 'react-icons/md';
// Import shared pieces.
import Input from '../ui/Input';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import FormAlert from '../ui/FormAlert';
import AuthenticatorSetup from '../two-factor/AuthenticatorSetup';
// Import texts.
import { twoFactorText } from '../../data/member/twoFactor';

// Step of the sign-in card that confirms a forced set-up with the first code; it shows the QR code and key of an authenticator app, or the email that was sent.
// "setup" is the state of the forced set-up and "onBack" returns to the email and password.
export default function SignInSetupCodeStep({ setup, onBack }) {
  // Read the texts of the step.
  const { setupCode: text, backLabel } = twoFactorText.signIn;
  const { form, enrollment } = setup;
  const { register, formState } = form;
  const { errors, isSubmitting } = formState;
  const isEmail = setup.activeMethod === 'email';

  // Render the method data, the field, the remember box, the messages and the buttons.
  return (
    <form onSubmit={setup.onConfirm} noValidate className="mt-4 flex flex-col gap-2.5">
      {isEmail ? (
        <div className="flex flex-col items-start gap-1.5">
          <p className="text-xs">{text.emailSent(setup.emailHint)}</p>
          <button type="button" disabled={isSubmitting || setup.resending} onClick={setup.resend} className="text-[11px] font-bold text-gold-deep hover:underline disabled:cursor-not-allowed disabled:opacity-60">
            {text.resendLabel}
          </button>
        </div>
      ) : (
        <AuthenticatorSetup otpauthUri={enrollment?.otpauthUri ?? ''} secret={enrollment?.secret ?? ''} />
      )}
      <Input
        id="sign-in-setup-code"
        rule="otpCode"
        label={text.fieldLabel}
        icon={text.fieldIcon}
        autoComplete="one-time-code"
        autoFocus
        placeholder={text.placeholder}
        error={errors.code?.message}
        {...register('code')}
      />
      <label className="flex w-fit cursor-pointer items-center gap-1.5 text-[11px] text-muted">
        <input type="checkbox" checked={setup.rememberDevice} onChange={(event) => setup.setRememberDevice(event.target.checked)} className="size-3.5 accent-gold" />
        {text.rememberLabel}
      </label>
      <FormAlert status={setup.notice ? 'success' : 'idle'} message={setup.notice} />
      <FormAlert status={setup.serverError ? 'error' : 'idle'} message={setup.serverError} />
      <Button type="submit" size="sm" disabled={isSubmitting || setup.resending} className="w-full" icon={isSubmitting ? <Spinner className="size-3.5" /> : <MdArrowForward aria-hidden="true" />}>
        {isSubmitting ? text.submittingLabel : text.submitLabel}
      </Button>
      <button type="button" onClick={onBack} className="text-[11px] font-bold text-gold-deep hover:underline">
        {backLabel}
      </button>
    </form>
  );
}
