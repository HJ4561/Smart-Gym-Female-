// Import React state.
import { useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the schema, the API call and the texts.
import { forgotPasswordSchema } from '../schemas/forgotPassword.schema';
import { requestPasswordReset } from '../api/passwordReset.api';
import { ApiError } from '../api/httpClient';
import { passwordResetText } from '../data/member/passwordReset';

// Take the first message of a backend field error, which is an array of messages or a single text.
const firstMessage = (value) => (Array.isArray(value) ? String(value[0] ?? '') : String(value ?? ''));

// Own the forgot-password form: validation, the request and its result.
// The sentence of a successful request is the same whether or not an account exists, so the page never reveals that.
export function useForgotPassword() {
  // Message of the last failed attempt and the sentence of a successful request.
  const [serverError, setServerError] = useState('');
  const [sentMessage, setSentMessage] = useState('');

  // Create the form with zod validation.
  const form = useForm({
    mode: 'onTouched',
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  // Send a valid email to the API layer and keep the sentence of the answer.
  const onSubmit = form.handleSubmit(async (values) => {
    setServerError('');
    try {
      const sentence = await requestPasswordReset(values);
      setSentMessage(sentence || passwordResetText.forgot.sentFallback);
    } catch (error) {
      // Anything but an API error is unexpected and gets the generic text.
      if (!(error instanceof ApiError)) {
        setServerError(passwordResetText.forgot.genericError);
        return;
      }
      // A message about the email goes under the field; the sentences of limits and mail problems go below the form.
      const emailMessage = firstMessage(error.fieldErrors?.email);
      if (emailMessage) form.setError('email', { type: 'server', message: emailMessage });
      setServerError(error.detail || (emailMessage ? '' : passwordResetText.forgot.genericError));
    }
  });

  // Expose everything the component needs.
  return { form, onSubmit, serverError, sentMessage };
}
