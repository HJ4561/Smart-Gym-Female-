// Import icons.
import { MdArrowForward } from 'react-icons/md';
// Import shared pieces.
import Input from '../ui/Input';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import FormAlert from '../ui/FormAlert';
// Import the logic hook and the texts.
import { useSignInVerification } from '../../hooks/useSignInVerification';
import { twoFactorText } from '../../data/member/twoFactor';

// Step of the sign-in card that asks for a 6-digit code or a backup code; "challenge" holds the ticket data of the step.
// "onComplete" receives the finished session, "onExpired" receives a sentence when the ticket is gone and "onBack" returns to the email and password.
export default function SignInCodeStep({ challenge, onComplete, onExpired, onBack }) {
  // Run the code form and its requests.
  const verification = useSignInVerification({ ticket: challenge.ticket, onComplete, onExpired });
  const { form, serverError, notice, resending } = verification;
  const { register, formState } = form;
  const { errors, isSubmitting } = formState;
  // Read the texts and icons of the step.
  const { code: text, backLabel } = twoFactorText.signIn;

  // Render the field, the remember box, the messages and the buttons.
  return (
    <form onSubmit={verification.onSubmit} noValidate className="mt-4 flex flex-col gap-2.5">
      <Input
        id="sign-in-code"
        rule="verificationCode"
        label={text.fieldLabel}
        icon={text.fieldIcon}
        autoComplete="one-time-code"
        autoFocus
        placeholder={text.placeholder}
        error={errors.code?.message}
        {...register('code')}
      />
      <label className="flex w-fit cursor-pointer items-center gap-1.5 text-[11px] text-muted">
        <input type="checkbox" checked={verification.rememberDevice} onChange={(event) => verification.setRememberDevice(event.target.checked)} className="size-3.5 accent-gold" />
        {text.rememberLabel}
      </label>
      {challenge.backupCodesLeft > 0 && <p className="text-[11px] text-muted">{text.backupLeft(challenge.backupCodesLeft)}</p>}
      <FormAlert status={notice ? 'success' : 'idle'} message={notice} />
      <FormAlert status={serverError ? 'error' : 'idle'} message={serverError} />
      <Button type="submit" size="sm" disabled={isSubmitting || resending} className="w-full" icon={isSubmitting ? <Spinner className="size-3.5" /> : <MdArrowForward aria-hidden="true" />}>
        {isSubmitting ? text.submittingLabel : text.submitLabel}
      </Button>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        {challenge.method === 'email' && (
          <button type="button" disabled={isSubmitting || resending} onClick={verification.resend} className="text-[11px] font-bold text-gold-deep hover:underline disabled:cursor-not-allowed disabled:opacity-60">
            {text.resendLabel}
          </button>
        )}
        <button type="button" onClick={onBack} className="text-[11px] font-bold text-gold-deep hover:underline">
          {backLabel}
        </button>
      </div>
    </form>
  );
}
