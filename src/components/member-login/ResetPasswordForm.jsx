// Import React state.
import { useState } from 'react';
// Import the router link and icons.
import { Link } from 'react-router-dom';
import { MdLock } from 'react-icons/md';
// Import shared pieces.
import SectionTag from '../ui/SectionTag';
import HighlightedText from '../ui/HighlightedText';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import FormAlert from '../ui/FormAlert';
// Import the form logic hook, texts and constants.
import { useResetPassword } from '../../hooks/useResetPassword';
import { passwordResetText } from '../../data/member/passwordReset';
import { MEMBER_ROUTES, ROUTES } from '../../constants/routes';

// Card that chooses a new password from the emailed link; "uid" and "token" come from the query string of the link.
// A missing or refused link shows a message and a button that requests a new link instead of the form.
export default function ResetPasswordForm({ uid, token }) {
  // Get the form instance, the submit handler and the messages.
  const { form, onSubmit, serverError, successMessage, invalidMessage } = useResetPassword({ uid, token });
  const { register, formState } = form;
  const { errors, isSubmitting } = formState;
  // Track whether the passwords are shown as plain text.
  const [showPassword, setShowPassword] = useState(false);
  const fieldType = showPassword ? 'text' : 'password';
  // Read the texts of the page.
  const { tag, tagIcon, reset } = passwordResetText;
  const SubmitIcon = reset.submitIcon;
  // The link is unusable when a part of it is missing or the backend refused it.
  const linkMessage = !uid || !token ? reset.invalidLinkMessage : invalidMessage;

  // Render the heading and the state that fits the link.
  return (
    <div>
      <SectionTag icon={tagIcon}>{tag}</SectionTag>
      <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight">
        <HighlightedText text={reset.title} highlight={reset.highlight} />
      </h1>

      {successMessage ? (
        <div className="mt-4 flex flex-col gap-2.5">
          <FormAlert status="success" message={successMessage} />
          <Button to={ROUTES.LOGIN} size="sm" className="w-full">
            {reset.goToSignInLabel}
          </Button>
        </div>
      ) : linkMessage ? (
        <div className="mt-4 flex flex-col gap-2.5">
          <FormAlert status="error" message={linkMessage} />
          <Button to={MEMBER_ROUTES.FORGOT_PASSWORD} size="sm" className="w-full">
            {reset.requestNewLinkLabel}
          </Button>
        </div>
      ) : (
        <>
          <p className="mt-1 text-xs leading-relaxed text-muted">{reset.description}</p>
          <form onSubmit={onSubmit} noValidate className="mt-4 flex flex-col gap-2.5">
            <Input
              id="reset-new-password"
              rule="newPassword"
              label={reset.newPasswordLabel}
              icon={MdLock}
              type={fieldType}
              autoComplete="new-password"
              placeholder={reset.newPasswordPlaceholder}
              error={errors.newPassword?.message}
              {...register('newPassword')}
            />
            <Input
              id="reset-confirm-password"
              rule={{ kind: 'password', maxLength: 64 }}
              label={reset.confirmPasswordLabel}
              icon={MdLock}
              type={fieldType}
              autoComplete="new-password"
              placeholder={reset.confirmPasswordPlaceholder}
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
            {/* Checkbox that reveals the passwords while it is checked. */}
            <label className="flex w-fit cursor-pointer items-center gap-1.5 text-[11px] text-muted">
              <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} className="size-3.5 accent-gold" />
              {reset.showPasswordLabel}
            </label>
            <FormAlert status={serverError ? 'error' : 'idle'} message={serverError} />
            <Button type="submit" size="sm" disabled={isSubmitting} className="w-full" icon={isSubmitting ? <Spinner className="size-3.5" /> : <SubmitIcon aria-hidden="true" />}>
              {isSubmitting ? reset.submittingLabel : reset.submitLabel}
            </Button>
          </form>
          <p className="mt-3 text-center text-[11px]">
            <Link to={ROUTES.LOGIN} className="font-bold text-gold-deep hover:underline">
              {passwordResetText.backLabel}
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
