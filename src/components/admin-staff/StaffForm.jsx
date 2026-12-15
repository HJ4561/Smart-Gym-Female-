// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import ConfirmStep from '../admin-shared/ConfirmStep';
import StaffModulesField from './StaffModulesField';
import NutritionistPhoneInput from '../admin-nutrition/NutritionistPhoneInput';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
// Import texts and helpers.
import { adminStaffText } from '../../data/admin/staff';
import { adminSharedText } from '../../data/admin/adminShared';
import { humanizeCode } from '../../utils/humanizeCode';
import { ROLES } from '../../constants/roles';
import { joinPhone, readNationalPhone } from '../../utils/buildAdminNutritionistModel';
import { STAFF_FIELD_KEYS, buildStaffDraft, parseStaffDraft } from '../../utils/buildAdminStaffModel';

// Form panel that adds a staff member or edits one; the checks run before any request is sent.
// "self" tells that the member is the signed-in person, whose role and status cannot be changed or removed.
export default function StaffForm({ mode, member, self, canResetPassword, busy, error, fieldErrors, onSubmit, onDelete, onResetPassword, onCancel }) {
  // Read the texts of the form.
  const { form: text, roles, table, deleteStep } = adminStaffText;
  const { actions } = adminSharedText;
  const isEdit = mode === 'edit';
  const roleOptions = roles.filter((item) => item.id !== 'all');
  // Text draft of the fields and the messages of the local checks.
  const [draft, setDraft] = useState(() => buildStaffDraft(member));
  const [localErrors, setLocalErrors] = useState({});
  // Whether the removal question is open inside the dialog.
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[STAFF_FIELD_KEYS[field]] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    // The message of an earlier check no longer applies once the field is edited.
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };
  // Digits that follow the fixed country code; null when the stored number has another country code and is edited as plain text.
  const nationalPhone = readNationalPhone(draft.phone, text.phonePrefix);
  // The typed digits are joined to the country code before they enter the draft.
  const changeNationalPhone = (event) => {
    setLocalErrors((current) => ({ ...current, phone: '' }));
    setDraft((current) => ({ ...current, phone: joinPhone(text.phonePrefix, event.target.value) }));
  };

  // Statuses of the select; the status of the member is kept even when it is not one of the standard statuses.
  const statusOptions = [...text.statusOptions];
  if (member?.status && !statusOptions.some((item) => item.value === member.status)) statusOptions.push({ value: member.status, label: humanizeCode(member.status) });

  // Department shown under the role: the saved one while the role is unchanged, otherwise the one the backend assigns to the chosen role.
  const departmentLabel = (member && member.role === draft.role ? member.departmentLabel : text.roleDepartments[draft.role]) || text.departmentEmptyLabel;
  // Replace the ticked front desk modules.
  const changeModules = (modules) => setDraft((current) => ({ ...current, modules }));

  // Check the draft; hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parseStaffDraft(draft, { isEdit, roles: roleOptions.map((item) => item.id), statuses: statusOptions });
    if (result.error) {
      setLocalErrors(result.error);
      return;
    }
    setLocalErrors({});
    onSubmit({ values: result.values });
  };

  // Render the dialog with the fields and the buttons; an existing member is named in the title with the email below it.
  return (
    <Modal title={isEdit ? member.fullName : text.addTitle} description={isEdit ? member.email : text.addDescription} onClose={onCancel} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <AdminField id="staff-email" rule={{ kind: 'email' }} label={text.fields.email} required={!isEdit} hint={isEdit ? text.emailReadOnlyHint : text.emailAddHint} error={errorOf('email')}>
          <input type="email" value={draft.email} onChange={change('email')} readOnly={isEdit} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="staff-first-name" rule={{ kind: 'personName', maxLength: text.limits.name }} label={text.fields.firstName} required error={errorOf('firstName')}>
          <input type="text" value={draft.firstName} onChange={change('firstName')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="staff-last-name" rule={{ kind: 'personName', maxLength: text.limits.name }} label={text.fields.lastName} required error={errorOf('lastName')}>
          <input type="text" value={draft.lastName} onChange={change('lastName')} disabled={busy} className={adminControlClass} />
        </AdminField>
        {nationalPhone === null ? (
          <AdminField id="staff-phone" rule={{ kind: 'phone' }} label={text.fields.phone} error={errorOf('phone')}>
            <input type="tel" value={draft.phone} onChange={change('phone')} disabled={busy} className={adminControlClass} />
          </AdminField>
        ) : (
          <AdminField id="staff-phone" rule={{ kind: 'saudiMobile' }} label={text.fields.phone} error={errorOf('phone')}>
            <NutritionistPhoneInput value={nationalPhone} onChange={changeNationalPhone} disabled={busy} />
          </AdminField>
        )}
        <AdminField id="staff-role" rule="choice" label={text.fields.role} required hint={self ? table.selfHint : text.roleHints[draft.role]} error={errorOf('role')}>
          <select value={draft.role} onChange={change('role')} disabled={busy || self} className={adminControlClass}>
            <option value="">{text.rolePlaceholder}</option>
            {roleOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="staff-password" rule="password" label={isEdit ? text.fields.newPassword : text.fields.password} hint={text.passwordAddHint} error={errorOf('password')} className="sm:col-span-2 lg:col-span-3">
          <input type="password" autoComplete="new-password" value={draft.password} onChange={change('password')} placeholder={text.passwordPlaceholder} disabled={busy} className={adminControlClass} />
        </AdminField>
        {/* The department follows the role, so it is shown but cannot be edited. */}
        <AdminField id="staff-department" rule="choice" label={text.fields.department} hint={text.departmentHint}>
          <input type="text" value={departmentLabel} readOnly disabled className={adminControlClass} />
        </AdminField>
        <AdminField id="staff-status" rule="choice" label={text.fields.status} required hint={self ? table.selfHint : undefined} error={errorOf('status')}>
          <select value={draft.status} onChange={change('status')} disabled={busy || self} className={adminControlClass}>
            {statusOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="staff-shift-start" rule="time" label={text.fields.shiftStart} error={errorOf('shiftStart')}>
          <input type="time" value={draft.shiftStart} onChange={change('shiftStart')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="staff-shift-end" rule="time" label={text.fields.shiftEnd} hint={text.shiftHint} error={errorOf('shiftEnd')}>
          <input type="time" value={draft.shiftEnd} onChange={change('shiftEnd')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="staff-joined" rule="date" label={text.fields.joinedAt} error={errorOf('joinedAt')}>
          <input type="date" value={draft.joinedAt} onChange={change('joinedAt')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="staff-notes" rule={{ kind: 'multiline', maxLength: text.limits.notes }} label={text.fields.notes} error={errorOf('notes')} className="sm:col-span-2 lg:col-span-3">
          <textarea rows={2} value={draft.notes} onChange={change('notes')} disabled={busy} className={adminTextareaClass} />
        </AdminField>
        {/* Only a receptionist works with the front desk modules. */}
        {draft.role === ROLES.RECEPTIONIST && <StaffModulesField selected={draft.modules} onChange={changeModules} disabled={busy} error={errorOf('modules')} />}
        {/* Removal question of an existing member; nothing is sent before it is confirmed. */}
        {isEdit && confirmingDelete && (
          <div className="sm:col-span-2 lg:col-span-3">
            <ConfirmStep question={deleteStep.question(member)} confirmLabel={deleteStep.confirm} busy={busy} onConfirm={() => onDelete(member)} onCancel={() => setConfirmingDelete(false)} />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-3">
          {/* Removal is offered for existing members other than the signed-in person. */}
          {isEdit && !self && (
            <Button type="button" variant="light" size="sm" disabled={busy || confirmingDelete} onClick={() => setConfirmingDelete(true)} className="text-red-700 shadow-card hover:bg-red-50">
              {text.deleteLabel}
            </Button>
          )}
          {/* A new temporary password can be emailed to an existing member who can sign in. */}
          {isEdit && canResetPassword && (
            <Button type="button" variant="light" size="sm" disabled={busy || confirmingDelete} onClick={() => onResetPassword(member)} className="shadow-card">
              {text.resetPasswordLabel}
            </Button>
          )}
          <div className="ml-auto flex items-center gap-2">
            <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
              {actions.cancel}
            </Button>
            <Button type="submit" size="sm" disabled={busy}>
              {busy ? actions.saving : isEdit ? text.save : text.create}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
