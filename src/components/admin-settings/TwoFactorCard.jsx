// Import shared pieces.
import TwoFactorPanel from '../two-factor/TwoFactorPanel';
import SettingsCard from './SettingsCard';
// Import texts.
import { adminSettingsText } from '../../data/admin/settings';

// Card of the settings page with the 2-step verification of the signed-in staff member.
export default function TwoFactorCard() {
  // Read the texts and the icon of the card.
  const { eyebrow, title, icon } = adminSettingsText.twoFactor;

  // Render the card around the shared panel.
  return (
    <SettingsCard index={4} eyebrow={eyebrow} title={title} icon={icon}>
      <TwoFactorPanel />
    </SettingsCard>
  );
}
