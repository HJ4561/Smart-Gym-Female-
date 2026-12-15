// Import React helpers.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
// Import form tooling.
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the API calls, the error type and the session store.
import { getCurrentUser, updateProfile } from '../api/auth.api';
import { ApiError } from '../api/httpClient';
import { updateSession } from '../utils/authSession';
// Import the schema, the pure helpers and the texts.
import { profileEditSchema } from '../schemas/profileEdit.schema';
import { getProfileChanges } from '../utils/buildProfileEditBody';
import { applyUserToMember } from '../utils/applyUserToMember';
import { validateImageFile } from '../utils/buildImageForm';
import { profileText } from '../data/member/profile';

// Read the texts of the edit form once.
const editText = profileText.edit;

// Map the field names of the backend to the field names of the form; the photo is handled separately.
const FIELD_MAP = {
  first_name: 'firstName',
  last_name: 'lastName',
  phone: 'phone',
  date_of_birth: 'dateOfBirth',
};

// Starting values of the form before the current details have been loaded.
const EMPTY_VALUES = { firstName: '', lastName: '', phone: '', dateOfBirth: '' };

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Take the first message of a backend field error, which is an array of messages or a single text.
function firstMessage(value) {
  if (Array.isArray(value)) return typeof value[0] === 'string' ? value[0] : '';
  return typeof value === 'string' ? value : '';
}

// Convert a text of the backend into a value for a form field; anything that is not a text becomes an empty string.
function toFieldText(value) {
  return typeof value === 'string' ? value : '';
}

// Build the starting values of the form from a user returned by the backend.
function valuesFromUser(user) {
  return {
    firstName: toFieldText(user?.first_name),
    lastName: toFieldText(user?.last_name),
    phone: toFieldText(user?.phone),
    dateOfBirth: toFieldText(user?.date_of_birth),
  };
}

// Own the profile edit panel: its open state, the loading of the current details, the form, the chosen photo, the request and the result.
export function useProfileEdit() {
  // Whether the form panel is open.
  const [isOpen, setIsOpen] = useState(false);
  // State of the request that reads the current details: idle, loading, ready or error.
  const [loadStatus, setLoadStatus] = useState('idle');
  // The user as last read from the backend or returned by a save.
  const [user, setUser] = useState(null);
  // The chosen photo file, or null when none is chosen.
  const [file, setFile] = useState(null);
  // Sentence shown under the photo field.
  const [photoError, setPhotoError] = useState('');
  // Sentence of a refusal that belongs to no field.
  const [serverError, setServerError] = useState('');
  // Success sentence shown above the cards after a save.
  const [notice, setNotice] = useState('');
  // Controller that cancels the request for the current details when the page closes.
  const controllerRef = useRef(null);
  // True while a save runs, so a second press in the same moment is ignored.
  const savingRef = useRef(false);

  // Create the form with zod validation.
  const form = useForm({ mode: 'onTouched', resolver: zodResolver(profileEditSchema), defaultValues: EMPTY_VALUES });
  // The values of the form, which change with every keystroke.
  const watched = useWatch({ control: form.control });

  // Cancel a running request when the page that owns the hook closes.
  useEffect(() => () => controllerRef.current?.abort(), []);

  // Read the current details of the user once, merge them into the session and fill the form from them.
  const load = useCallback(() => {
    // A newer request always replaces an older one.
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setLoadStatus('loading');
    getCurrentUser({ signal: controller.signal })
      .then((answer) => {
        // A cancelled request must never touch the state.
        if (controller.signal.aborted) return;
        // An answer that is not an object cannot fill the form, so it counts as a failure.
        if (!isPlainObject(answer)) {
          setLoadStatus('error');
          return;
        }
        // Keep the stored session in step with the backend.
        updateSession({ user: answer });
        setUser(answer);
        form.reset(valuesFromUser(answer));
        setLoadStatus('ready');
      })
      .catch((error) => {
        // A cancelled request is ignored; the panel was closed or the page left.
        if (controller.signal.aborted || error?.name === 'AbortError') return;
        setLoadStatus('error');
      });
  }, [form]);

  // Close the panel and drop everything the member typed or chose, so the next opening starts from the stored details.
  const close = useCallback(() => {
    setIsOpen(false);
    setFile(null);
    setPhotoError('');
    setServerError('');
    // Restore the form from the last known details; an unloaded panel simply resets to empty values.
    form.reset(user ? valuesFromUser(user) : EMPTY_VALUES);
  }, [form, user]);

  // Open the panel when it is closed and close it when it is open; the details are loaded on the first opening only.
  const toggle = useCallback(() => {
    // Pressing the button while the panel is open closes it.
    if (isOpen) {
      close();
      return;
    }
    setNotice('');
    setIsOpen(true);
    // The details stay fresh for the rest of the visit, so they are read again only after a failure or before the first reading.
    if (loadStatus === 'idle' || loadStatus === 'error') load();
  }, [close, isOpen, load, loadStatus]);

  // Choose a photo: a file that breaks a rule is refused at once and nothing is kept.
  const chooseFile = useCallback((chosen) => {
    // Choosing nothing, for example by cancelling the file dialog, leaves the current choice as it is.
    if (!chosen) return;
    const problem = validateImageFile(chosen);
    setPhotoError(problem);
    if (!problem) setFile(chosen);
  }, []);

  // Forget the chosen photo.
  const clearFile = useCallback(() => {
    setFile(null);
    setPhotoError('');
  }, []);

  // The changes the member made so far; an unloaded panel has none.
  const changes = useMemo(() => (user ? getProfileChanges(watched, user) : {}), [watched, user]);
  // Saving is possible when a field changed or a photo is chosen.
  const hasChanges = Boolean(file) || Object.keys(changes).length > 0;

  // Send the changes of a valid form to the backend and apply the answer to the session.
  const onSubmit = form.handleSubmit(async (values) => {
    // Ignore a second press while a save runs.
    if (savingRef.current) return;
    // Nothing changed means nothing is sent.
    const submitted = getProfileChanges(values, user);
    if (Object.keys(submitted).length === 0 && !file) return;
    savingRef.current = true;
    setServerError('');
    try {
      // Send only the changed fields, together with the photo when one is chosen.
      const answer = await updateProfile({ changes: submitted, file });
      // The answer is the whole updated user; the top bar and the profile card read the session, so they change at once.
      updateSession({ user: answer, member: applyUserToMember(answer) });
      setUser(answer);
      form.reset(valuesFromUser(answer));
      setFile(null);
      setPhotoError('');
      setIsOpen(false);
      setNotice(editText.savedNotice);
    } catch (error) {
      // Anything but an API error is unexpected and gets the generic text.
      if (!(error instanceof ApiError)) {
        setServerError(editText.genericError);
        return;
      }
      // Show every known field sentence next to its field and collect the rest.
      const leftovers = [];
      let shownOnField = false;
      Object.entries(error.fieldErrors).forEach(([key, messages]) => {
        const message = firstMessage(messages);
        if (FIELD_MAP[key]) {
          form.setError(FIELD_MAP[key], { type: 'server', message });
          shownOnField = true;
        } else if (key === 'avatar') {
          setPhotoError(message);
          shownOnField = true;
        } else if (message) {
          leftovers.push(message);
        }
      });
      // A readable detail sentence or the other field sentences go above the buttons; the generic text is only the last resort.
      const message = error.detail || leftovers.join(' ');
      setServerError(message || (shownOnField ? '' : editText.genericError));
    } finally {
      savingRef.current = false;
    }
  });

  // Expose everything the components need.
  return {
    isOpen,
    toggle,
    close,
    loadStatus,
    retryLoad: load,
    user,
    form,
    onSubmit,
    file,
    chooseFile,
    clearFile,
    photoError,
    serverError,
    notice,
    canSave: hasChanges,
    busy: form.formState.isSubmitting,
  };
}
