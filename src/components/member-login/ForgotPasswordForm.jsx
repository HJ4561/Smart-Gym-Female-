// Import the router link.
import { Link } from 'react-router-dom';
// Import shared pieces.
import SectionTag from '../ui/SectionTag';
import HighlightedText from '../ui/HighlightedText';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import FormAlert from '../ui/FormAlert';
// Import the form logic hook, texts and constants.
import { useForgotPassword } from '../../hooks/useForgotPassword';
import { passwordResetText } from '../../data/member/passwordReset';
import { ROUTES } from '../../constants/routes';

// Card that asks for an email and requests a password reset link; the success sentence is the same whether or not an account exists.
export default function ForgotPasswordForm() {
  // Get the form instance, the submit handler and the messages.
  const { form, onSubmit, serverError, sentMessage } = useForgotPassword();
  const { register, formState } = form;
  const { errors, isSubmitting } = formState;
  // Read the texts of the page.
  const { tag, tagIcon, backLabel, forgot } = passwordResetText;
  const SubmitIcon = forgot.submitIcon;

  // Render the heading, then the form or the success message, and the link back to the sign-in page.
  return (
    <div>
      <SectionTag icon={tagIcon}>{tag}</SectionTag>
      <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight">
        <HighlightedText text={forgot.title} highlight={forgot.highlight} />
      </h1>
      <p className="mt-1 text-xs leading-relaxed text-muted">{forgot.description}</p>

      {sentMessage ? (
        <FormAlert status="success" message={sentMessage} className="mt-4" />
      ) : (
        <form onSubmit={onSubmit} noValidate className="mt-4 flex flex-col gap-2.5">
          <Input
            id="forgot-email"
            rule="email"
            label={forgot.emailLabel}
            icon={forgot.emailIcon}
            type="email"
            autoComplete="email"
            placeholder={forgot.emailPlaceholder}
            error={errors.email?.message}
            {...register('email')}
          />
          <FormAlert status={serverError ? 'error' : 'idle'} message={serverError} />
          <Button type="submit" size="sm" disabled={isSubmitting} className="w-full" icon={isSubmitting ? <Spinner className="size-3.5" /> : <SubmitIcon aria-hidden="true" />}>
            {isSubmitting ? forgot.submittingLabel : forgot.submitLabel}
          </Button>
        </form>
      )}

      <p className="mt-3 text-center text-[11px]">
        <Link to={ROUTES.LOGIN} className="font-bold text-gold-deep hover:underline">
          {backLabel}
        </Link>
      </p>
    </div>
  );
}
