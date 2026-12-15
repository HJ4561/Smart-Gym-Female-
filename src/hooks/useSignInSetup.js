// Import React state.
import { useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the schema, the API calls, the helpers and the texts.
import { setupCodeSchema } from '../schemas/twoFactor.schema';
import { chooseSetupMethod, confirmSetup, resendSignInCode } from '../api/twoFactor.api';
import { ApiError } from '../api/httpClient';
import { describeExpiredTicket } from '../utils/buildSignInOutcome';
import { memberLoginText } from '../data/member/login';
import { twoFactorText } from '../data/member/twoFactor';

// The methods that the set-up knows, in the order they are offered.
const KNOWN_METHODS = ['totp', 'email'];

// Take the first message of a backend field error, which is an array of messages or a single text.
const firstMessage = (value) => (Array.isArray(value) ? String(value[0] ?? '') : String(value ?? ''));

// Own the forced set-up during sign-in: the chosen method, the data of the enrollment, the confirmation form and the requests.
// "challenge" is the set-up outcome of the login answer; "onEnrolled" runs once the method was accepted, "onConfirmed" receives the session
// with the backup codes, and "onExpired" receives a sentence when the sign-in ticket is no longer valid.
export function useSignInSetup({ challenge, onEnrolled, onConfirmed, onExpired }) {
  // Texts of the set-up code step.
  const { setupCode: text } = twoFactorText.signIn;
  // Method the person picked, the data returned for it, and whether the browser should be remembered.
  const [selected, setSelected] = useState('');
  const [enrollment, setEnrollment] = useState(null);
  const [rememberDevice, setRememberDevice] = useState(false);
  // Flags of the running requests and the messages of the last attempts.
  const [choosing, setChoosing] = useState(false);
  const [resending, setResending] = useState(false);
  const [serverError, setServerError] = useState('');
  const [notice, setNotice] = useState('');

  // Create the confirmation form with zod validation.
  const form = useForm({
    mode: 'onTouched',
    resolver: zodResolver(setupCodeSchema),
    defaultValues: { code: '' },
  });

  // Methods offered by the backend; an empty or unknown list falls back to both known methods.
  const offered = KNOWN_METHODS.filter((method) => challenge?.methods?.includes(method));
  const options = offered.length > 0 ? offered : KNOWN_METHODS;
  // The email method needs a usable address on the account.
  const emailAvailable = challenge?.emailAvailable === true;
  const canUse = (method) => options.includes(method) && (method !== 'email' || emailAvailable);
  // The picked method, or the first one that can be used.
  const method = selected && canUse(selected) ? selected : (options.find(canUse) ?? 'totp');
  // The method that the backend confirmed for the enrollment.
  const activeMethod = enrollment?.method || method;
  // A new ticket in the answer replaces the old one; otherwise the old one stays.
  const ticket = enrollment?.ticket || challenge?.ticket || '';

  // Show a failed request: an expired ticket leaves the flow, a code message goes under the field and any other sentence goes below the form.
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

  // Send the chosen method; the answer holds the secret or the masked email address and opens the code step.
  const continueSetup = async () => {
    if (choosing) return;
    setServerError('');
    setNotice('');
    setChoosing(true);
    try {
      setEnrollment(await chooseSetupMethod({ ticket, method }));
      onEnrolled();
    } catch (error) {
      showFailure(error);
    } finally {
      setChoosing(false);
    }
  };

  // Confirm the set-up with the first code; the answer is the session with the backup codes.
  const onConfirm = form.handleSubmit(async ({ code }) => {
    setServerError('');
    setNotice('');
    try {
      const outcome = await confirmSetup({ ticket, code, rememberDevice });
      if (outcome.kind === 'session') onConfirmed(outcome);
      else setServerError(memberLoginText.genericError);
    } catch (error) {
      showFailure(error);
    }
  });

  // Ask the backend to email a new code to the account that is being secured.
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

  // Forget everything of the current set-up, for example when the person returns to the email and password.
  const reset = () => {
    setSelected('');
    setEnrollment(null);
    setRememberDevice(false);
    setServerError('');
    setNotice('');
    form.reset({ code: '' });
  };

  // Expose everything the two set-up steps need.
  return {
    options,
    canUse,
    method,
    setMethod: setSelected,
    activeMethod,
    enrollment,
    emailHint: enrollment?.emailHint || challenge?.emailHint || '',
    form,
    onConfirm,
    continueSetup,
    choosing,
    resend,
    resending,
    rememberDevice,
    setRememberDevice,
    serverError,
    notice,
    reset,
  };
}
