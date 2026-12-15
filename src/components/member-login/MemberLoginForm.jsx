// Import shared pieces.
import SectionTag from '../ui/SectionTag';
import HighlightedText from '../ui/HighlightedText';
import SignInCredentialsStep from './SignInCredentialsStep';
import SignInCodeStep from './SignInCodeStep';
import SignInSetupMethodStep from './SignInSetupMethodStep';
import SignInSetupCodeStep from './SignInSetupCodeStep';
import SignInBackupCodesStep from './SignInBackupCodesStep';
// Import the flow hook and the texts.
import { useMemberLogin } from '../../hooks/useMemberLogin';
import { memberLoginText } from '../../data/member/login';
import { twoFactorText } from '../../data/member/twoFactor';

// Sign-in card of the member portal; all logic lives in the useMemberLogin hook, and redirectTo is the page the user originally asked for.
// The tag stays on every step while the headline, the sentence under it and the content follow the current step.
export default function MemberLoginForm({ redirectTo }) {
  // Run the whole sign-in flow.
  const login = useMemberLogin(redirectTo);
  const { step, challenge } = login;
  // Read the texts of the steps.
  const { signIn } = twoFactorText;

  // Pick the headline and the sentence of the current step; the backend sentence of the ticket is preferred where there is one.
  const heading = {
    credentials: { title: memberLoginText.title, highlight: memberLoginText.highlight, description: memberLoginText.description },
    code: { ...memberLoginText.steps.code, description: challenge?.detail || signIn.code.fallbackDescription },
    setupMethod: { ...memberLoginText.steps.setupMethod, description: challenge?.detail || signIn.setupMethod.fallbackDescription },
    setupCode: { ...memberLoginText.steps.setupCode, description: login.setup.enrollment?.detail || signIn.setupCode.fallbackDescription },
    backupCodes: { ...memberLoginText.steps.backupCodes, description: twoFactorText.backupCodes.description },
  }[step];

  // Render the heading and the step component.
  return (
    <div>
      <SectionTag icon={memberLoginText.tagIcon}>{memberLoginText.tag}</SectionTag>
      <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight">
        <HighlightedText text={heading.title} highlight={heading.highlight} />
      </h1>
      {/* The backup codes panel carries its own explanation, so the sentence is not repeated there. */}
      {step !== 'backupCodes' && <p className="mt-1 text-xs leading-relaxed text-muted">{heading.description}</p>}

      {step === 'credentials' && <SignInCredentialsStep login={login} focusEmail={login.focusEmail} />}
      {step === 'code' && <SignInCodeStep challenge={challenge} onComplete={login.completeSignIn} onExpired={login.expire} onBack={login.goBack} />}
      {step === 'setupMethod' && <SignInSetupMethodStep setup={login.setup} onBack={login.goBack} />}
      {step === 'setupCode' && <SignInSetupCodeStep setup={login.setup} onBack={login.goBack} />}
      {step === 'backupCodes' && <SignInBackupCodesStep codes={login.backupCodes} onContinue={() => login.completeSignIn()} />}
    </div>
  );
}
