// Import React state.
import { useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the schemas, the API calls, the shared hook and the texts.
import { enableTwoFactorSchema, setupCodeSchema } from '../schemas/twoFactor.schema';
import { confirmTwoFactorEnable, sendTwoFactorCode, startTwoFactorEnable } from '../api/twoFactor.api';
import { useAdminMutation } from './useAdminMutation';
import { twoFactorText } from '../data/member/twoFactor';

// Own the dialog that turns 2-step verification on or switches its method: the password and method form, the code form, the backup codes and the requests.
// "status" is the status of the account when the dialog opens; "onStatus" receives the status of the final answer and "onDone" closes the dialog.
export function useTwoFactorSetup({ status, onStatus, onDone }) {
  // Whether the account already had 2-step verification when the dialog opened; it stays fixed while the dialog is open.
  const [switching] = useState(status.enabled);
  // Current step: "start" asks for the password and the method, "code" confirms the first code and "backup" shows the backup codes.
  const [step, setStep] = useState('start');
  // Data returned for the chosen method (ticket, secret or masked email address) and the backup codes of the final answer.
  const [enrollment, setEnrollment] = useState(null);
  const [codes, setCodes] = useState([]);
  // Sentence of the last email that was sent.
  const [notice, setNotice] = useState('');
  // One mutation per request, so the controls of one step never block each other.
  const startMutation = useAdminMutation();
  const confirmMutation = useAdminMutation();
  const resendMutation = useAdminMutation();

  // A switch preselects the other method; the email method is only preselected when the account can use it.
  const otherMethod = status.method === 'totp' ? 'email' : 'totp';
  const initialMethod = switching && (otherMethod !== 'email' || status.emailAvailable) ? otherMethod : 'totp';

  // Form of the first step.
  const startForm = useForm({
    mode: 'onTouched',
    resolver: zodResolver(enableTwoFactorSchema),
    defaultValues: { password: '', method: initialMethod },
  });
  // Form of the code step.
  const codeForm = useForm({
    mode: 'onTouched',
    resolver: zodResolver(setupCodeSchema),
    defaultValues: { code: '' },
  });

  // Send the password and the method; the answer carries the ticket and opens the code step.
  const onStart = startForm.handleSubmit(async (values) => {
    setNotice('');
    const result = await startMutation.run(() => startTwoFactorEnable(values));
    if (!result.ok) return;
    setEnrollment(result.value);
    setStep('code');
  });

  // Confirm the first code; the account now uses 2-step verification, so the status is handed over and the backup codes are shown.
  const onConfirm = codeForm.handleSubmit(async ({ code }) => {
    setNotice('');
    const result = await confirmMutation.run(() => confirmTwoFactorEnable({ ticket: enrollment?.ticket ?? '', code }));
    if (!result.ok) return;
    onStatus(result.value);
    // An answer without backup codes has nothing more to show.
    if (result.value.backupCodes.length === 0) {
      onDone();
      return;
    }
    setCodes(result.value.backupCodes);
    setStep('backup');
  });

  // Email a new code to the account when the method is email.
  const resend = async () => {
    setNotice('');
    const result = await resendMutation.run(() => sendTwoFactorCode());
    if (result.ok) setNotice(result.value || twoFactorText.dialogs.codeSentFallback);
  };

  // Expose everything the dialog needs.
  return {
    switching,
    step,
    enrollment,
    codes,
    notice,
    method: startForm.watch('method'),
    setMethod: (method) => startForm.setValue('method', method, { shouldDirty: true }),
    startForm,
    onStart,
    startBusy: startMutation.busy,
    startError: startMutation.error,
    startFieldErrors: startMutation.fieldErrors,
    codeForm,
    onConfirm,
    confirmBusy: confirmMutation.busy,
    confirmError: confirmMutation.error,
    confirmFieldErrors: confirmMutation.fieldErrors,
    resend,
    resendBusy: resendMutation.busy,
    resendError: resendMutation.error,
    busy: startMutation.busy || confirmMutation.busy || resendMutation.busy,
  };
}
