// Import React state.
import { useState } from 'react';
// Import the router link and icons.
import { Link } from 'react-router-dom';
import { MdMail, MdLock, MdArrowForward } from 'react-icons/md';
// Import shared pieces.
import Input from '../ui/Input';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import FormAlert from '../ui/FormAlert';
// Import texts and constants.
import { memberLoginText } from '../../data/member/login';
import { buildJoinPath, MEMBER_ROUTES } from '../../constants/routes';
import { t as tr } from '../../i18n/translate';

// First step of the sign-in card: the email and password fields, the link to the password reset and the sign-in button.
// "login" is the result of the sign-in hook; "focusEmail" moves the focus to the email field when the person returns to this step.
export default function SignInCredentialsStep({ login, focusEmail = false }) {
  // Get the form instance, the submit handler and the server message.
  const { form, onSubmit, serverError } = login;
  const { register, formState } = form;
  const { errors, isSubmitting } = formState;
  // Track whether the password is shown as plain text.
  const [showPassword, setShowPassword] = useState(false);

  // Render the fields, the help links and the button.
  return (
    <>
      <form onSubmit={onSubmit} noValidate className="mt-4 flex flex-col gap-2.5">
        <Input
          id="member-email"
          rule="email"
          label={tr("Email Address")}
          icon={MdMail}
          type="email"
          autoComplete="email"
          autoFocus={focusEmail}
          placeholder={tr("ayesha@example.com")}
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          id="member-password"
          rule="password"
          label={tr("Password")}
          icon={MdLock}
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder={tr("Your password")}
          error={errors.password?.message}
          {...register('password')}
        />
        <div className="flex items-center justify-between gap-2">
          {/* Checkbox that reveals the password while it is checked. */}
          <label className="flex w-fit cursor-pointer items-center gap-1.5 text-[11px] text-muted">
            <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} className="size-3.5 accent-gold" />
            {memberLoginText.showPasswordLabel}
          </label>
          <Link to={MEMBER_ROUTES.FORGOT_PASSWORD} className="text-[11px] font-bold text-gold-deep hover:underline">
            {memberLoginText.forgotPasswordLabel}
          </Link>
        </div>
        {/* Message of a failed sign-in attempt. */}
        <FormAlert status={serverError ? 'error' : 'idle'} message={serverError} />
        <Button type="submit" size="sm" disabled={isSubmitting} className="w-full" icon={isSubmitting ? <Spinner className="size-3.5" /> : <MdArrowForward aria-hidden="true" />}>
          {isSubmitting ? memberLoginText.submittingLabel : memberLoginText.submitLabel}
        </Button>
      </form>

      {/* Link for visitors without an account. */}
      <p className="mt-3 text-center text-[11px] text-muted">
        {memberLoginText.joinPrompt}{' '}
        <Link to={buildJoinPath()} className="font-bold text-gold-deep hover:underline">
          {memberLoginText.joinLabel}
        </Link>
      </p>
    </>
  );
}
