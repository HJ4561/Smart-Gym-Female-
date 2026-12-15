// Import React state.
import { useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the schema, the API calls, the shared hook and the texts.
import { renewBackupCodesSchema } from '../schemas/twoFactor.schema';
import { renewBackupCodes, sendTwoFactorCode } from '../api/twoFactor.api';
import { useAdminMutation } from './useAdminMutation';
import { twoFactorText } from '../data/member/twoFactor';

// Own the dialog that creates new backup codes: the code form, the request for an emailed code and the renewal request.
// "onStatus" receives the status of the answer; the new codes stay in the dialog until it is closed.
export function useBackupCodesRenewal({ onStatus }) {
  // The new backup codes once the renewal succeeded, and the sentence of the last email that was sent.
  const [codes, setCodes] = useState(null);
  const [notice, setNotice] = useState('');
  // One mutation per request, so the controls never block each other.
  const renewMutation = useAdminMutation();
  const sendMutation = useAdminMutation();

  // Create the form with zod validation.
  const form = useForm({
    mode: 'onTouched',
    resolver: zodResolver(renewBackupCodesSchema),
    defaultValues: { code: '' },
  });

  // Send the code; the answer carries the fresh backup codes and the old ones stop working.
  const onSubmit = form.handleSubmit(async (values) => {
    setNotice('');
    const result = await renewMutation.run(() => renewBackupCodes(values));
    if (!result.ok) return;
    onStatus(result.value);
    setCodes(result.value.backupCodes);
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
    codes,
    busy: renewMutation.busy || sendMutation.busy,
    error: renewMutation.error || sendMutation.error,
    fieldErrors: renewMutation.fieldErrors,
  };
}
