// Import React state.
import { useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the router helper that moves the user after the change.
import { useNavigate } from 'react-router-dom';
// Import the schema, the API call, the session store, the helpers and the texts.
import { changePasswordSchema } from '../schemas/changePassword.schema';
import { changePassword } from '../api/auth.api';
import { ApiError } from '../api/httpClient';
import { getSession, updateSession } from '../utils/authSession';
import { removeTrustedDeviceToken } from '../utils/trustedDevices';
import { getHomeRoute } from '../utils/getHomeRoute';
import { changePasswordText } from '../data/member/changePassword';

// Map the field names of the backend to the field names of the form.
const FIELD_MAP = {
  old_password: 'oldPassword',
  new_password: 'newPassword',
  new_password_confirm: 'confirmPassword',
};

// Take the first message of a backend field error, which is an array of messages or a single text.
function firstMessage(value) {
  return Array.isArray(value) ? String(value[0] ?? '') : String(value ?? '');
}

// Own the change-password form: validation, the request, the session flag and the redirect.
// With "onSuccess" the hook calls that function after a successful change instead of opening the home page of the role.
export function useChangePassword({ onSuccess } = {}) {
  // Message of the last failed attempt that does not belong to one field.
  const [serverError, setServerError] = useState('');
  // Router function used to leave the screen.
  const navigate = useNavigate();

  // Create the form with zod validation.
  const form = useForm({
    mode: 'onTouched',
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { oldPassword: '', newPassword: '', confirmPassword: '' },
  });

  // Send valid values to the API layer, clear the forced-change flag and open the home page of the role.
  const onSubmit = form.handleSubmit(async (values) => {
    setServerError('');
    try {
      await changePassword(values);
      // The password is now permanent, so the guards stop redirecting to this screen.
      updateSession({ user: { must_change_password: false } });
      // The backend forgets the trusted browsers of the account when the password changes, so the stored token is no longer useful.
      removeTrustedDeviceToken(getSession()?.user?.email);
      if (onSuccess) {
        onSuccess();
        return;
      }
      const user = getSession()?.user;
      navigate(getHomeRoute(user), { replace: true });
    } catch (error) {
      // Anything but an API error is unexpected and gets the generic text.
      if (!(error instanceof ApiError)) {
        setServerError(changePasswordText.genericError);
        return;
      }
      // Validation errors: show the known fields next to their inputs and collect the rest.
      const leftovers = [];
      let shownOnField = false;
      Object.entries(error.fieldErrors).forEach(([key, messages]) => {
        const field = FIELD_MAP[key];
        if (field) {
          form.setError(field, { type: 'server', message: firstMessage(messages) });
          shownOnField = true;
        } else {
          leftovers.push(firstMessage(messages));
        }
      });
      // A readable detail message or the other field messages go below the form.
      const message = error.detail || leftovers.filter(Boolean).join(' ');
      // The generic text is only needed when nothing else explains the failure.
      setServerError(message || (shownOnField ? '' : changePasswordText.genericError));
    }
  });

  // Expose everything the component needs.
  return { form, onSubmit, serverError };
}
