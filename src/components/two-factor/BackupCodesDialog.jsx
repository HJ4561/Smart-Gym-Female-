// Import icons.
import { MdLock } from 'react-icons/md';
// Import shared pieces.
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import BackupCodesPanel from './BackupCodesPanel';
// Import the logic hook and the texts.
import { useBackupCodesRenewal } from '../../hooks/useBackupCodesRenewal';
import { twoFactorText } from '../../data/member/twoFactor';

// Dialog that creates new backup codes after a current code or backup code was entered; the old codes stop working.
// "status" is the status of the account, "onStatus" receives the status of the answer and "onClose" closes the dialog.
export default function BackupCodesDialog({ status, onStatus, onClose }) {
  // Run the form and the requests.
  const flow = useBackupCodesRenewal({ onStatus });
  // Read the texts of the dialog.
  const { dialogs, workingLabel, backupCodes } = twoFactorText;
  const { form } = flow;
  const { errors } = form.formState;

  // Render the new codes once they exist, otherwise the form.
  return (
    <Modal title={dialogs.newCodesTitle} size="md" onClose={onClose} locked={flow.busy}>
      {flow.codes ? (
        <div className="flex flex-col gap-2.5">
          <FormAlert status="success" message={backupCodes.oldCodesNotice} />
          <BackupCodesPanel codes={flow.codes} onContinue={onClose} continueLabel={dialogs.doneLabel} />
        </div>
      ) : (
        <form onSubmit={flow.onSubmit} noValidate className="flex flex-col gap-2.5">
          <Input
            id="backup-codes-code"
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
              {flow.busy ? workingLabel : dialogs.createCodesLabel}
            </Button>
            <Button type="button" variant="light" size="sm" disabled={flow.busy} onClick={onClose}>
              {dialogs.cancelLabel}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
