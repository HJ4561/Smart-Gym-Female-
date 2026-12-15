// Import React state.
import { useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the schema, the API calls, the helpers and the texts.
import { signInCodeSchema } from '../schemas/twoFactor.schema';
import { resendSignInCode, verifySignInCode } from '../api/twoFactor.api';
import { ApiError } from '../api/httpClient';
import { describeExpiredTicket } from '../utils/buildSignInOutcome';
import { memberLoginText } from '../data/member/login';
import { twoFactorText } from '../data/member/twoFactor';

// Take the first message of a backend field error, which is an array of messages or a single text.
const firstMessage = (value) => (Array.isArray(value) ? String(value[0] ?? '') : String(value ?? ''));

// Own the code step of the sign-in: the code form, the verify request, the request for a new email code and their messages.
// "onComplete" receives the finished session; "onExpired" receives a sentence when the sign-in ticket is no longer valid.
export function useSignInVerification({ ticket, onComplete, onExpired }) {
  // Texts of the code step.
  const { code: text } = twoFactorText.signIn;
  // Whether the browser should be remembered after a successful sign-in; it is off until the person ticks the box.
  const [rememberDevice, setRememberDevice] = useState(false);
  // Sentence of the last failure that does not belong to the code field, and the sentence of the last successful resend.
  const [serverError, setServerError] = useState('');
  const [notice, setNotice] = useState('');
  // Whether a new code is being requested.
  const [resending, setResending] = useState(false);

  // Create the form with zod validation.
  const form = useForm({
    mode: 'onTouched',
    resolver: zodResolver(signInCodeSchema),
    defaultValues: { code: '' },
  });

  // Show a failed request: an expired ticket leaves the step, a code message goes under the field and any other sentence goes below the form.
  const showFailure = (error) => {
    const expired = describeExpiredTicket(error, twoFactorText.ticketExpiredMessage);
    if (expired) {
      onExpired(expired);
      return;
    }
    if (!(error instanceof ApiError)) {
      setServerError(memberLoginText.genericError);
      return;
    }
    const codeMessage = firstMessage(error.fieldErrors?.code);
    if (codeMessage) form.setError('code', { type: 'server', message: codeMessage });
    const leftovers = Object.entries(error.fieldErrors ?? {})
      .filter(([field]) => field !== 'code')
      .map(([, messages]) => firstMessage(messages))
      .filter(Boolean);
    setServerError(error.detail || leftovers.join(' ') || (codeMessage ? '' : memberLoginText.genericError));
  };

  // Send the code; a rejected code keeps the ticket, so the person can try again.
  const onSubmit = form.handleSubmit(async ({ code }) => {
    setServerError('');
    setNotice('');
    try {
      const outcome = await verifySignInCode({ ticket, code, rememberDevice });
      if (outcome.kind === 'session') onComplete(outcome);
      else setServerError(memberLoginText.genericError);
    } catch (error) {
      showFailure(error);
    }
  });

  // Ask the backend to email a new code and show its sentence.
  const resend = async () => {
    if (resending) return;
    setServerError('');
    setNotice('');
    setResending(true);
    try {
      const sentence = await resendSignInCode({ ticket });
      setNotice(sentence || text.resentFallback);
    } catch (error) {
      showFailure(error);
    } finally {
      setResending(false);
    }
  };

  // Expose everything the step needs.
  return { form, onSubmit, serverError, notice, resending, resend, rememberDevice, setRememberDevice };
}
