// Import icons.
import { MdLock } from 'react-icons/md';
// Import shared pieces.
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
// Import the logic hook and the texts.
import { useTwoFactorDisable } from '../../hooks/useTwoFactorDisable';
import { twoFactorText } from '../../data/member/twoFactor';

// Dialog that turns 2-step verification off after the password and a current code or backup code were entered.
// "status" is the status of the account, "onStatus" receives the status of the answer and "onClose" closes the dialog.
export default function TwoFactorDisableDialog({ status, onStatus, onClose }) {
  // Run the form and the requests.
  const flow = useTwoFactorDisable({ onStatus, onDone: onClose });
  // Read the texts of the dialog.
  const { dialogs, workingLabel } = twoFactorText;
  const { form } = flow;
  const { errors } = form.formState;

  // Render the fields, the messages and the buttons.
  return (
    <Modal title={dialogs.turnOffTitle} size="md" onClose={onClose} locked={flow.busy}>
      <form onSubmit={flow.onSubmit} noValidate className="flex flex-col gap-2.5">
        <Input
          id="two-factor-disable-password"
          rule="password"
          label={dialogs.passwordLabel}
          icon={MdLock}
          type="password"
          autoComplete="current-password"
          placeholder={dialogs.passwordPlaceholder}
          error={errors.password?.message || flow.fieldErrors.password}
          {...form.register('password')}
        />
        <Input
          id="two-factor-disable-code"
          rule="verificationCode"
          label={dialogs.codeOrBackupLabel}
          icon={MdLock}
          autoComplete="one-time-code"
          placeholder={dialogs.codeOrBackupPlaceholder}
          error={errors.code?.message || flow.fieldErrors.code}
          {...form.register('code')}
        />
        {status.method === 'email' && (
          <Button type="button" variant="light" size="xs" disabled={flow.busy} onClick={flow.sendCode} className="self-start">
            {dialogs.emailCodeLabel}
          </Button>
        )}
        <FormAlert status={flow.notice ? 'success' : 'idle'} message={flow.notice} />
        <FormAlert status={flow.error ? 'error' : 'idle'} message={flow.error} />
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" size="sm" disabled={flow.busy}>
            {flow.busy ? workingLabel : dialogs.turnOffAction}
          </Button>
          <Button type="button" variant="light" size="sm" disabled={flow.busy} onClick={onClose}>
            {dialogs.cancelLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
