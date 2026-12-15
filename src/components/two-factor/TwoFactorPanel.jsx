// Import React state.
import { useState } from 'react';
// Import shared pieces.
import AsyncState from '../ui/AsyncState';
import Button from '../ui/Button';
import StatusPill from '../member-shared/StatusPill';
import { SettingRow } from '../admin-settings/SettingsCard';
import TwoFactorSetupDialog from './TwoFactorSetupDialog';
import TwoFactorDisableDialog from './TwoFactorDisableDialog';
import BackupCodesDialog from './BackupCodesDialog';
import TrustedDevicesList from './TrustedDevicesList';
// Import the logic hook, helpers and texts.
import { useTwoFactor } from '../../hooks/useTwoFactor';
import { cn } from '../../utils/cn';
import { twoFactorText } from '../../data/member/twoFactor';

// 2-step verification of the signed-in account: the status rows, the actions that fit the situation, the trusted browsers and the three dialogs.
// The panel loads its own status and is shared by the member profile and the admin settings.
export default function TwoFactorPanel({ className }) {
  // Load the status and the actions that forget browsers.
  const twoFactor = useTwoFactor();
  const { status } = twoFactor;
  // Name of the open dialog: "setup", "disable" or "codes"; an empty text means that none is open.
  const [dialog, setDialog] = useState('');
  // Read the texts of the panel.
  const { panel, methods } = twoFactorText;

  // Close the open dialog.
  const closeDialog = () => setDialog('');

  // Render the loading and error states, the rows, the actions and the dialogs.
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <AsyncState loading={twoFactor.loading} error={twoFactor.error} onRetry={twoFactor.reload} loadingLabel={panel.loadingLabel} errorMessage={panel.errorMessage}>
        {status && (
          <>
            <dl>
              <SettingRow label={panel.rows.status}>
                <StatusPill tone={status.enabled ? 'success' : 'muted'}>{status.enabled ? panel.statusOn : panel.statusOff}</StatusPill>
              </SettingRow>
              {status.enabled && (
                <>
                  <SettingRow label={panel.rows.method}>{methods[status.method]?.label ?? '--'}</SettingRow>
                  <SettingRow label={panel.rows.backupCodes}>{status.backupCodesLeft}</SettingRow>
                  <SettingRow label={panel.rows.trustedBrowsers}>{status.trustedDevices.length}</SettingRow>
                </>
              )}
            </dl>

            {/* The gym can switch the feature off, in which case no action is offered. */}
            {!status.gymEnabled ? (
              <p className="rounded-xl bg-gold-soft px-3 py-2 text-xs font-medium">{panel.gymOffNote}</p>
            ) : (
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {!status.enabled && (
                    <Button type="button" size="xs" onClick={() => setDialog('setup')}>
                      {panel.turnOnLabel}
                    </Button>
                  )}
                  {status.enabled && (
                    <>
                      <Button type="button" size="xs" onClick={() => setDialog('setup')}>
                        {panel.switchLabel}
                      </Button>
                      <Button type="button" size="xs" variant="soft" onClick={() => setDialog('codes')}>
                        {panel.newCodesLabel}
                      </Button>
                      <Button type="button" size="xs" variant="dark" disabled={status.required} aria-describedby={status.required ? 'two-factor-required-note' : undefined} onClick={() => setDialog('disable')}>
                        {panel.turnOffLabel}
                      </Button>
                    </>
                  )}
                </div>
                {status.enabled && status.required && (
                  <p id="two-factor-required-note" className="text-[10px] text-muted">
                    {panel.requiredNote}
                  </p>
                )}
              </div>
            )}

            {status.enabled && status.trustedDevices.length > 0 && (
              <TrustedDevicesList devices={status.trustedDevices} busy={twoFactor.forgetBusy} error={twoFactor.forgetError} onForget={twoFactor.forgetDevice} onForgetAll={twoFactor.forgetAll} />
            )}

            {dialog === 'setup' && <TwoFactorSetupDialog status={status} onStatus={twoFactor.replaceStatus} onClose={closeDialog} />}
            {dialog === 'disable' && <TwoFactorDisableDialog status={status} onStatus={twoFactor.replaceStatus} onClose={closeDialog} />}
            {dialog === 'codes' && <BackupCodesDialog status={status} onStatus={twoFactor.replaceStatus} onClose={closeDialog} />}
          </>
        )}
      </AsyncState>
    </div>
  );
}
