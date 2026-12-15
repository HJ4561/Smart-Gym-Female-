// Import React state.
import { useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the router helper that moves the user after signing in.
import { useNavigate } from 'react-router-dom';
// Import the schema, the API call, the session stores, the helpers and the texts.
import { memberLoginSchema } from '../schemas/memberLogin.schema';
import { loginUser } from '../api/auth.api';
import { ApiError } from '../api/httpClient';
import { saveSession, takeSignInNotice } from '../utils/authSession';
import { getTrustedDeviceToken, removeTrustedDeviceToken, saveTrustedDeviceToken } from '../utils/trustedDevices';
import { buildSignInOutcome } from '../utils/buildSignInOutcome';
import { buildSessionMember } from '../utils/buildSessionMember';
import { resolvePostLoginRoute } from '../utils/getHomeRoute';
import { memberLoginText } from '../data/member/login';
import { useSignInSetup } from './useSignInSetup';

// Own the whole sign-in flow of the card: the credentials form, the current step, the ticket of the step, the stored session and the redirect; "from" is the page the user originally asked for.
// The step is one of "credentials", "code", "setupMethod", "setupCode" and "backupCodes".
export function useMemberLogin(from) {
  // Message of the last failed attempt.
  const [serverError, setServerError] = useState(() => takeSignInNotice());
  // Current step of the card and the ticket data of the step; the credentials step has no ticket.
  const [step, setStep] = useState('credentials');
  const [challenge, setChallenge] = useState(null);
  // Session that waits until the person confirms that the backup codes were saved.
  const [pendingSession, setPendingSession] = useState(null);
  // Whether the email field should take the focus, which is the case after the person returned to the first step.
  const [focusEmail, setFocusEmail] = useState(false);
  // Router function used to leave the sign-in page.
  const navigate = useNavigate();

  // Create the form with zod validation.
  const form = useForm({
    mode: 'onTouched',
    resolver: zodResolver(memberLoginSchema),
    defaultValues: { email: '', password: '' },
  });

  // State and actions of the forced set-up steps.
  const setup = useSignInSetup({
    challenge,
    onEnrolled: () => setStep('setupCode'),
    onConfirmed: (session) => showBackupCodes(session),
    onExpired: (message) => returnToCredentials(message),
  });

  // Go back to the email and password: the ticket, the pending session and the messages are dropped, and the typed password is cleared.
  function returnToCredentials(message = '') {
    setChallenge(null);
    setPendingSession(null);
    setup.reset();
    form.setValue('password', '');
    setServerError(message);
    setFocusEmail(true);
    setStep('credentials');
  }

  // Finish the sign-in: keep the session, remember the browser when the backend returned a token and open the right page for the role.
  // Without an argument the session that waited for the backup codes is used.
  function completeSignIn(session) {
    const finished = session ?? pendingSession;
    if (!finished) return;
    const { access, refresh, user, deviceToken } = finished;
    // Remember the session so a page refresh keeps the user signed in.
    saveSession({ access, refresh, user, member: buildSessionMember({ user }) });
    // Remember the browser so the next sign-in of this email does not ask for a code.
    if (deviceToken) saveTrustedDeviceToken(user.email, deviceToken);
    // Replace the sign-in page in the history so the back button does not return to it.
    navigate(resolvePostLoginRoute(user, from), { replace: true });
  }

  // Show the backup codes of a finished set-up; the session is kept back until the person confirms. Without codes the sign-in finishes at once.
  function showBackupCodes(session) {
    if (session.backupCodes.length === 0) {
      completeSignIn(session);
      return;
    }
    setPendingSession(session);
    setStep('backupCodes');
  }

  // Send valid credentials to the API layer and continue with the step that the answer asks for.
  const onSubmit = form.handleSubmit(async (values) => {
    setServerError('');
    // A trusted browser token of this email is sent along, so no code is asked while the backend still accepts it.
    const storedToken = getTrustedDeviceToken(values.email);
    try {
      const outcome = buildSignInOutcome(await loginUser({ ...values, deviceToken: storedToken }));
      if (outcome.kind === 'session') {
        completeSignIn(outcome);
      } else if (outcome.kind === 'verify') {
        // A code was asked although a token was sent, so the backend no longer accepts that token.
        if (storedToken) removeTrustedDeviceToken(values.email);
        setChallenge(outcome);
        setStep('code');
      } else if (outcome.kind === 'setup') {
        setup.reset();
        setChallenge(outcome);
        setStep('setupMethod');
      } else {
        setServerError(memberLoginText.genericError);
      }
    } catch (error) {
      // Prefer the message of the backend (wrong credentials, lockout, unreachable server) and fall back to a friendly generic text.
      setServerError(error instanceof ApiError && error.detail ? error.detail : memberLoginText.genericError);
    }
  });

  // Expose everything the component needs.
  return {
    form,
    onSubmit,
    serverError,
    step,
    challenge,
    setup,
    backupCodes: pendingSession?.backupCodes ?? [],
    focusEmail,
    goBack: () => returnToCredentials(''),
    expire: returnToCredentials,
    completeSignIn,
    showBackupCodes,
  };
}
