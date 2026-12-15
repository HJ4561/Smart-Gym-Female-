// Import React state.
import { useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the schema, the API call, the session hook, the shared hook and the texts.
import { signInSecuritySchema } from '../schemas/signInSecurity.schema';
import { updateSignInSecurity } from '../api/adminSettings.api';
import { useAdminMutation } from './useAdminMutation';
import { useAuthSession } from './useAuthSession';
import { adminSettingsText } from '../data/admin/settings';

// Own the gym-wide sign-in security card: the draft of the two switches, the password form, the save request and its messages.
// Only an admin can change the switches; "onSaved" runs after a successful save so the page can reload its settings quietly.
export function useSignInSecurity({ security, onSaved }) {
  // The role comes from the session; a manager sees the card read-only.
  const session = useAuthSession();
  const canEdit = session?.user?.role === 'admin';
  // Draft of the switches while the admin has flipped one, or null while nothing is being changed.
  const [draft, setDraft] = useState(null);
  // Values returned by the last save; they are shown until a newly loaded security block arrives.
  const [saved, setSaved] = useState(null);
  const [source, setSource] = useState(security);
  if (security !== source) {
    setSource(security);
    setSaved(null);
  }
  // Confirmation sentence of the last save.
  const [notice, setNotice] = useState('');
  // One mutation for the save request.
  const mutation = useAdminMutation();

  // Create the password form with zod validation.
  const form = useForm({
    mode: 'onTouched',
    resolver: zodResolver(signInSecuritySchema),
    defaultValues: { password: '' },
  });

  // The values that are stored on the server and the values that are shown.
  const current = saved ?? security;
  const shown = draft ?? current;
  // The switches that differ from the stored values; only these are sent.
  const changes = {
    ...(shown.enabled !== current.enabled ? { twoFactorEnabled: shown.enabled } : {}),
    ...(shown.requiredForStaff !== current.requiredForStaff ? { requiredForStaff: shown.requiredForStaff } : {}),
  };
  const hasChanges = Object.keys(changes).length > 0;

  // Flip one switch inside the draft.
  const toggle = (key) => {
    if (!canEdit) return;
    setNotice('');
    setDraft({ ...shown, [key]: !shown[key] });
  };

  // Drop the draft and the typed password.
  const cancel = () => {
    mutation.reset();
    form.reset({ password: '' });
    setDraft(null);
  };

  // Send the changed switches together with the password of the admin.
  const onSubmit = form.handleSubmit(async ({ password }) => {
    const result = await mutation.run(() => updateSignInSecurity({ ...changes, password }));
    if (!result.ok) return;
    setSaved(result.value);
    setDraft(null);
    form.reset({ password: '' });
    setNotice(adminSettingsText.signInSecurity.saved);
    onSaved?.();
  });

  // Expose everything the card needs.
  return {
    canEdit,
    shown,
    current,
    hasChanges,
    toggle,
    cancel,
    form,
    onSubmit,
    busy: mutation.busy,
    error: mutation.error,
    fieldErrors: mutation.fieldErrors,
    notice,
  };
}
