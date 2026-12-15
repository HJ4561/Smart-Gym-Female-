// Import shared pieces.
import BackupCodesPanel from '../two-factor/BackupCodesPanel';
// Import texts.
import { twoFactorText } from '../../data/member/twoFactor';

// Last step of a forced set-up: the backup codes are shown once, and the sign-in finishes when the person confirms that they were saved.
export default function SignInBackupCodesStep({ codes, onContinue }) {
  // Render the panel; the session is only started when the person continues.
  return (
    <div className="mt-4">
      <BackupCodesPanel codes={codes} onContinue={onContinue} continueLabel={twoFactorText.backupCodes.continueLabel} />
    </div>
  );
}
