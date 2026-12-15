// Import React state.
import { useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the schema, the API call, the trusted browser store and the texts.
import { resetPasswordSchema } from '../schemas/resetPassword.schema';
import { resetPassword } from '../api/passwordReset.api';
import { ApiError } from '../api/httpClient';
import { clearTrustedDeviceTokens } from '../utils/trustedDevices';
import { passwordResetText } from '../data/member/passwordReset';

// Map the field names of the backend to the field names of the form.
const FIELD_MAP = {
  new_password: 'newPassword',
  new_password_confirm: 'confirmPassword',
};

// Take the first message of a backend field error, which is an array of messages or a single text.
const firstMessage = (value) => (Array.isArray(value) ? String(value[0] ?? '') : String(value ?? ''));

// Own the reset-password form: validation, the request, the mapping of field errors and the result.
// "uid" and "token" come from the emailed link; all stored trusted browser tokens are removed after a successful reset because the backend forgets them.
export function useResetPassword({ uid, token }) {
  // Message of the last failed attempt that does not belong to one field.
  const [serverError, setServerError] = useState('');
  // Sentence of a successful reset and sentence of a link that the backend refused.
  const [successMessage, setSuccessMessage] = useState('');
  const [invalidMessage, setInvalidMessage] = useState('');

  // Create the form with zod validation.
  const form = useForm({
    mode: 'onTouched',
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  // Send valid passwords together with the link data to the API layer.
  const onSubmit = form.handleSubmit(async (values) => {
    setServerError('');
    try {
      const sentence = await resetPassword({ uid, token, newPassword: values.newPassword, confirmPassword: values.confirmPassword });
      clearTrustedDeviceTokens();
      setSuccessMessage(sentence || passwordResetText.reset.successFallback);
    } catch (error) {
      // Anything but an API error is unexpected and gets the generic text.
      if (!(error instanceof ApiError)) {
        setServerError(passwordResetText.reset.genericError);
        return;
      }
      // A refused link answers with a sentence and no field messages; the link cannot be used again, so the form gives way to a new request.
      if (error.status === 400 && error.detail) {
        setInvalidMessage(error.detail);
        return;
      }
      // Validation errors: show the known fields next to their inputs and collect the rest.
      const leftovers = [];
      let shownOnField = false;
      Object.entries(error.fieldErrors ?? {}).forEach(([key, messages]) => {
        const field = FIELD_MAP[key];
        if (field) {
          form.setError(field, { type: 'server', message: firstMessage(messages) });
          shownOnField = true;
        } else {
          leftovers.push(firstMessage(messages));
        }
      });
      const message = error.detail || leftovers.filter(Boolean).join(' ');
      setServerError(message || (shownOnField ? '' : passwordResetText.reset.genericError));
    }
  });

  // Expose everything the component needs.
  return { form, onSubmit, serverError, successMessage, invalidMessage };
}
