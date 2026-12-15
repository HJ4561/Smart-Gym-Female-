// Import icons.
import { MdLock } from 'react-icons/md';
// Import shared pieces.
import Input from '../ui/Input';
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import StatusPill from '../member-shared/StatusPill';
import PreferenceSwitch from '../member-notifications/PreferenceSwitch';
import SettingsCard, { SettingRow } from './SettingsCard';
// Import the logic hook and the texts.
import { useSignInSecurity } from '../../hooks/useSignInSecurity';
import { adminSettingsText } from '../../data/admin/settings';

// Gym-wide sign-in security: two switches that only an admin can change, two read-only rows, and a password confirmation for every change.
// "security" is the security block of the settings and "onSaved" lets the page reload its settings quietly.
export default function SignInSecurityCard({ security, onSaved }) {
  // Run the draft, the form and the save request.
  const flow = useSignInSecurity({ security, onSaved });
  // Read the texts and the icon of the card.
  const { eyebrow, title, icon, switches, rows, days, emailAvailable, emailNotAvailable, passwordLabel, passwordPlaceholder, saveLabel, savingLabel, cancelLabel, readOnlyNote } = adminSettingsText.signInSecurity;
  const { form } = flow;
  const { errors } = form.formState;

  // Render the switches, the rows and, while a change is pending, the password form.
  return (
    <SettingsCard index={5} eyebrow={eyebrow} title={title} icon={icon}>
      <div className="flex flex-col gap-2 py-2">
        <PreferenceSwitch
          id="sign-in-security-enabled"
          label={switches.enabled.label}
          description={switches.enabled.description}
          checked={flow.shown.enabled}
          disabled={!flow.canEdit || flow.busy}
          onToggle={() => flow.toggle('enabled')}
        />
        <PreferenceSwitch
          id="sign-in-security-required"
          label={switches.requiredForStaff.label}
          description={switches.requiredForStaff.description}
          checked={flow.shown.requiredForStaff}
          disabled={!flow.canEdit || flow.busy}
          onToggle={() => flow.toggle('requiredForStaff')}
        />
      </div>
      <SettingRow label={rows.trustDays}>{flow.current.trustDays === null ? '--' : days(flow.current.trustDays)}</SettingRow>
      <SettingRow label={rows.emailCodes}>
        <StatusPill tone={flow.current.emailCodes ? 'success' : 'muted'}>{flow.current.emailCodes ? emailAvailable : emailNotAvailable}</StatusPill>
      </SettingRow>
      <div className="mt-auto flex flex-col gap-2.5 pt-3">
        {!flow.canEdit && <FormAlert status="info" message={readOnlyNote} />}
        <FormAlert status={flow.notice && !flow.hasChanges ? 'success' : 'idle'} message={flow.notice} />
        {flow.canEdit && flow.hasChanges && (
          <form onSubmit={flow.onSubmit} noValidate className="flex flex-col gap-2.5 rounded-xl bg-alabaster p-3">
            <Input
              id="sign-in-security-password"
              rule="password"
              label={passwordLabel}
              icon={MdLock}
              type="password"
              autoComplete="current-password"
              placeholder={passwordPlaceholder}
              error={errors.password?.message || flow.fieldErrors.password}
              {...form.register('password')}
            />
            <FormAlert status={flow.error ? 'error' : 'idle'} message={flow.error} />
            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" size="sm" disabled={flow.busy}>
                {flow.busy ? savingLabel : saveLabel}
              </Button>
              <Button type="button" variant="light" size="sm" disabled={flow.busy} onClick={flow.cancel}>
                {cancelLabel}
              </Button>
            </div>
          </form>
        )}
      </div>
    </SettingsCard>
  );
}
