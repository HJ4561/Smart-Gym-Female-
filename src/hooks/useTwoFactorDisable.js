// Import form tooling.
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the schema, the API calls, the shared hook and the texts.
import { disableTwoFactorSchema } from '../schemas/twoFactor.schema';
import { disableTwoFactor, sendTwoFactorCode } from '../api/twoFactor.api';
import { useAdminMutation } from './useAdminMutation';
import { twoFactorText } from '../data/member/twoFactor';

// Own the dialog that turns 2-step verification off: the password and code form, the request for an emailed code and the turn-off request.
// "onStatus" receives the status of the answer and "onDone" closes the dialog.
export function useTwoFactorDisable({ onStatus, onDone }) {
  // Sentence of the last email that was sent.
  const [notice, setNotice] = useState('');
  // One mutation per request, so the controls never block each other.
  const disableMutation = useAdminMutation();
  const sendMutation = useAdminMutation();

  // Create the form with zod validation.
  const form = useForm({
    mode: 'onTouched',
    resolver: zodResolver(disableTwoFactorSchema),
    defaultValues: { password: '', code: '' },
  });

  // Send the password and the code; a refusal of the backend (for example for a role that must keep 2-step verification on) stays in the dialog.
  const onSubmit = form.handleSubmit(async (values) => {
    setNotice('');
    const result = await disableMutation.run(() => disableTwoFactor(values));
    if (!result.ok) return;
    onStatus(result.value);
    onDone();
  });

  // Email a code to the account when the method is email.
  const sendCode = async () => {
    setNotice('');
    const result = await sendMutation.run(() => sendTwoFactorCode());
    if (result.ok) setNotice(result.value || twoFactorText.dialogs.codeSentFallback);
  };

  // Expose everything the dialog needs.
  return {
    form,
    onSubmit,
    sendCode,
    notice,
    busy: disableMutation.busy || sendMutation.busy,
    error: disableMutation.error || sendMutation.error,
    fieldErrors: disableMutation.fieldErrors,
  };
}
