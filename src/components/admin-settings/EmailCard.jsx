// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import SettingsCard, { SettingRow } from './SettingsCard';
// Import texts.
import { adminSettingsText } from '../../data/admin/settings';

// Email settings: whether emails are sent, how, from which address and who is told about contact form messages.
export default function EmailCard({ email }) {
  // Read the texts and icon of the card.
  const { eyebrow, title, icon, rows, sendingOn, sendingOff, nobodyNotified } = adminSettingsText.email;

  // Render the rows.
  return (
    <SettingsCard index={1} eyebrow={eyebrow} title={title} icon={icon}>
      <SettingRow label={rows.sending}>
        <StatusPill tone={email.sending ? 'success' : 'warning'}>{email.sending ? sendingOn : sendingOff}</StatusPill>
      </SettingRow>
      <SettingRow label={rows.method}>{email.method}</SettingRow>
      <SettingRow label={rows.from}>
        <span className="break-all">{email.from}</span>
      </SettingRow>
      <SettingRow label={rows.notifies}>
        <span className="break-all">{email.contactFormNotifies || nobodyNotified}</span>
      </SettingRow>
    </SettingsCard>
  );
}
