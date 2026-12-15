// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import ChangePasswordForm from '../member-login/ChangePasswordForm';
import SettingsCard, { SettingRow } from './SettingsCard';
// Import texts.
import { adminSettingsText } from '../../data/admin/settings';

// Account of the signed-in staff member: name, email and role, with the password form opening inside the card.
export default function AccountCard({ me }) {
  // Read the texts and icons of the card.
  const { eyebrow, title, icon, badge, rows, changePasswordLabel, changePasswordIcon: PasswordIcon, closeLabel, manageStaffLabel, manageStaffIcon: StaffIcon, manageStaffTo, passwordChanged } = adminSettingsText.account;
  // Whether the password form is open and whether the password was just changed.
  const [formOpen, setFormOpen] = useState(false);
  const [changed, setChanged] = useState(false);

  // Close the form and confirm the change.
  const handleChanged = () => {
    setFormOpen(false);
    setChanged(true);
  };

  // Render the rows, the confirmation, the form and the two buttons.
  return (
    <SettingsCard index={3} eyebrow={eyebrow} title={title} icon={icon} badge={badge}>
      <SettingRow label={rows.name}>{me.name}</SettingRow>
      <SettingRow label={rows.email}>
        <span className="break-all">{me.email}</span>
      </SettingRow>
      <SettingRow label={rows.role}>
        <span className="rounded-full bg-charcoal px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white">{me.role}</span>
      </SettingRow>
      <div className="mt-auto flex flex-col gap-3 pt-3">
        {changed && !formOpen && <FormAlert status="success" message={passwordChanged} />}
        {formOpen && (
          <div className="rounded-xl bg-alabaster p-3">
            <ChangePasswordForm onSuccess={handleChanged} />
          </div>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          <Button
            type="button"
            size="sm"
            aria-expanded={formOpen}
            onClick={() => {
              setChanged(false);
              setFormOpen((value) => !value);
            }}
            icon={<PasswordIcon aria-hidden="true" className="size-4" />}
            className="uppercase tracking-wide"
          >
            {formOpen ? closeLabel : changePasswordLabel}
          </Button>
          <Button to={manageStaffTo} variant="dark" size="sm" icon={<StaffIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
            {manageStaffLabel}
          </Button>
        </div>
      </div>
    </SettingsCard>
  );
}
