// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import SettingsCard, { SettingRow } from './SettingsCard';
// Import texts.
import { adminSettingsText } from '../../data/admin/settings';

// Payment settings: the provider, the mode, whether the keys are set, the currency and the VAT rate.
export default function PaymentsCard({ payments }) {
  // Read the texts and icons of the card.
  const { eyebrow, title, icon, rows, modes, keySet, keyMissing } = adminSettingsText.payments;
  const { missing } = adminSettingsText;
  // A known mode gets its own wording and tone; any other text is shown as it is.
  const mode = modes[payments.mode] ?? (payments.mode ? { label: payments.mode, tone: 'neutral' } : null);

  // Render the rows.
  return (
    <SettingsCard index={0} eyebrow={eyebrow} title={title} icon={icon}>
      <SettingRow label={rows.provider}>{payments.provider}</SettingRow>
      <SettingRow label={rows.mode}>{mode ? <StatusPill tone={mode.tone}>{mode.label}</StatusPill> : missing}</SettingRow>
      <SettingRow label={rows.publishableKey}>
        <StatusPill tone={payments.publishableKeySet ? 'success' : 'danger'}>{payments.publishableKeySet ? keySet : keyMissing}</StatusPill>
      </SettingRow>
      <SettingRow label={rows.webhookSecret}>
        <StatusPill tone={payments.webhookSecretSet ? 'success' : 'danger'}>{payments.webhookSecretSet ? keySet : keyMissing}</StatusPill>
      </SettingRow>
      <SettingRow label={rows.currency}>{payments.currency}</SettingRow>
      <SettingRow label={rows.vat}>{payments.vatRate === null ? missing : `${payments.vatRate}%`}</SettingRow>
    </SettingsCard>
  );
}
