// Import icons.
import { MdLock } from 'react-icons/md';
// Import shared pieces.
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import MethodChoice from './MethodChoice';
import AuthenticatorSetup from './AuthenticatorSetup';
import BackupCodesPanel from './BackupCodesPanel';
// Import the logic hook and the texts.
import { useTwoFactorSetup } from '../../hooks/useTwoFactorSetup';
import { twoFactorText } from '../../data/member/twoFactor';

// The two methods that can be chosen.
const METHODS = ['totp', 'email'];

// Dialog that turns 2-step verification on or switches its method: password and method, then the first code, then the backup codes.
// "status" is the status of the account, "onStatus" receives the status of the final answer and "onClose" closes the dialog.
export default function TwoFactorSetupDialog({ status, onStatus, onClose }) {
  // Run the three steps of the dialog.
  const flow = useTwoFactorSetup({ status, onStatus, onDone: onClose });
  // Read the texts of the dialog.
  const { dialogs, workingLabel } = twoFactorText;
  const { startForm, codeForm } = flow;
  const startErrors = startForm.formState.errors;
  const codeErrors = codeForm.formState.errors;
  // The email method needs a usable address on the account.
  const canUse = (method) => method !== 'email' || status.emailAvailable;
  const isEmail = flow.enrollment?.method === 'email';

  // Render the step that is open.
  return (
    <Modal title={flow.switching ? dialogs.switchTitle : dialogs.turnOnTitle} size="md" onClose={onClose} locked={flow.busy}>
      {flow.step === 'start' && (
        <form onSubmit={flow.onStart} noValidate className="flex flex-col gap-2.5">
          <Input
            id="two-factor-setup-password"
            rule="password"
            label={dialogs.passwordLabel}
            icon={MdLock}
            type="password"
            autoComplete="current-password"
            placeholder={dialogs.passwordPlaceholder}
            error={startErrors.password?.message || flow.startFieldErrors.password}
            {...startForm.register('password')}
          />
          <MethodChoice value={flow.method} onChange={flow.setMethod} options={METHODS} canUse={canUse} disabled={flow.busy} />
          <FormAlert status={flow.startError ? 'error' : 'idle'} message={flow.startError} />
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" size="sm" disabled={flow.busy}>
              {flow.startBusy ? workingLabel : dialogs.continueLabel}
            </Button>
            <Button type="button" variant="light" size="sm" disabled={flow.busy} onClick={onClose}>
              {dialogs.cancelLabel}
            </Button>
          </div>
        </form>
      )}

      {flow.step === 'code' && (
        <form onSubmit={flow.onConfirm} noValidate className="flex flex-col gap-2.5">
          {isEmail ? (
            <div className="flex flex-col items-start gap-1.5">
              <p className="text-xs">{dialogs.emailSent(flow.enrollment.emailHint)}</p>
              <Button type="button" variant="light" size="xs" disabled={flow.busy} onClick={flow.resend}>
                {dialogs.emailNewCodeLabel}
              </Button>
            </div>
          ) : (
            <AuthenticatorSetup otpauthUri={flow.enrollment?.otpauthUri ?? ''} secret={flow.enrollment?.secret ?? ''} />
          )}
          <Input
            id="two-factor-setup-code"
            rule="otpCode"
            label={dialogs.sixDigitLabel}
            icon={MdLock}
            autoComplete="one-time-code"
            placeholder={dialogs.sixDigitPlaceholder}
            error={codeErrors.code?.message || flow.confirmFieldErrors.code}
            {...codeForm.register('code')}
          />
          <FormAlert status={flow.notice ? 'success' : 'idle'} message={flow.notice} />
          <FormAlert status={flow.confirmError || flow.resendError ? 'error' : 'idle'} message={flow.confirmError || flow.resendError} />
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" size="sm" disabled={flow.busy}>
              {flow.confirmBusy ? workingLabel : dialogs.confirmLabel}
            </Button>
            <Button type="button" variant="light" size="sm" disabled={flow.busy} onClick={onClose}>
              {dialogs.cancelLabel}
            </Button>
          </div>
        </form>
      )}

      {flow.step === 'backup' && <BackupCodesPanel codes={flow.codes} onContinue={onClose} continueLabel={dialogs.doneLabel} />}
    </Modal>
  );
}
