// Import React state.
import { useState } from 'react';
// Import icons.
import { MdLock, MdArrowForward } from 'react-icons/md';
// Import shared pieces.
import SectionTag from '../ui/SectionTag';
import HighlightedText from '../ui/HighlightedText';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import FormAlert from '../ui/FormAlert';
// Import the form logic hooks and the texts.
import { useChangePassword } from '../../hooks/useChangePassword';
import { useLogoutConfirm } from '../../hooks/useLogoutConfirm';
import LogoutConfirmDialog from '../shared/LogoutConfirmDialog';
import { changePasswordText } from '../../data/member/changePassword';

// Change-password form; all logic lives in the useChangePassword hook. "forced" tells whether a temporary password is being replaced.
// With "onSuccess" the form works inside another page: it calls the function after the change instead of leaving the page, and it has no sign-out button.
export default function ChangePasswordForm({ forced = false, onSuccess }) {
  // Get the form instance, the submit handler and the server message.
  const { form, onSubmit, serverError } = useChangePassword({ onSuccess });
  // The form is the main heading of its own page, and a section heading when it sits inside another page.
  const Heading = onSuccess ? 'h2' : 'h1';
  const { requestLogout, dialogProps } = useLogoutConfirm();
  const { register, formState } = form;
  const { errors, isSubmitting } = formState;
  // Track whether the passwords are shown as plain text.
  const [showPassword, setShowPassword] = useState(false);
  const fieldType = showPassword ? 'text' : 'password';

  // Render the heading, the fields and the sign-out button.
  return (
    <div>
      <SectionTag icon={changePasswordText.tagIcon}>{changePasswordText.tag}</SectionTag>
      <Heading className="mt-2 text-2xl font-extrabold leading-tight tracking-tight">
        <HighlightedText text={changePasswordText.title} highlight={changePasswordText.highlight} />
      </Heading>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        {forced ? changePasswordText.forcedDescription : changePasswordText.voluntaryDescription}
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-4 flex flex-col gap-2.5">
        <Input
          id="change-old-password"
          rule="password"
          label={changePasswordText.oldPasswordLabel}
          icon={MdLock}
          type={fieldType}
          autoComplete="current-password"
          placeholder={changePasswordText.oldPasswordPlaceholder}
          error={errors.oldPassword?.message}
          {...register('oldPassword')}
        />
        <Input
          id="change-new-password"
          rule="newPassword"
          label={changePasswordText.newPasswordLabel}
          icon={MdLock}
          type={fieldType}
          autoComplete="new-password"
          placeholder={changePasswordText.newPasswordPlaceholder}
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <Input
          id="change-confirm-password"
          rule={{ kind: "password", maxLength: 64 }}
          label={changePasswordText.confirmPasswordLabel}
          icon={MdLock}
          type={fieldType}
          autoComplete="new-password"
          placeholder={changePasswordText.confirmPasswordPlaceholder}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        {/* Checkbox that reveals the passwords while it is checked. */}
        <label className="flex w-fit cursor-pointer items-center gap-1.5 text-[11px] text-muted">
          <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} className="size-3.5 accent-gold" />
          {changePasswordText.showPasswordLabel}
        </label>
        {/* Message of a failed attempt that does not belong to one field. */}
        <FormAlert status={serverError ? 'error' : 'idle'} message={serverError} />
        <Button type="submit" size="sm" disabled={isSubmitting} className="w-full" icon={isSubmitting ? <Spinner className="size-3.5" /> : <MdArrowForward aria-hidden="true" />}>
          {isSubmitting ? changePasswordText.submittingLabel : changePasswordText.submitLabel}
        </Button>
      </form>

      {/* Way out for a user who is stuck on this screen. */}
      {!onSuccess && (
        <div className="mt-3 text-center">
          <button type="button" onClick={requestLogout} className="text-[11px] font-bold text-gold-deep hover:underline">
            {changePasswordText.signOutLabel}
          </button>
          {/* Confirmation dialog of the sign out button. */}
          <LogoutConfirmDialog {...dialogProps} />
        </div>
      )}
    </div>
  );
}
