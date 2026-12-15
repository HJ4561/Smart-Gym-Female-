// Import React helpers.
import { useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { getCoachProfile, updateCoachProfile, uploadCoachPhoto } from '../api/coachProfile.api';
import { buildCoachProfileDraft, parseCoachProfileDraft, validateCoachPhoto } from '../utils/buildCoachProfileModel';
import { applyUserToMember } from '../utils/applyUserToMember';
import { updateSession } from '../utils/authSession';
import { coachProfileText } from '../data/coach/profile';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useRefreshableResource } from './useRefreshableResource';

// Names of the backend fields that belong to the fields of the form, so the message of the backend shows under the right control.
const BACKEND_FIELD_KEYS = {
  first_name: 'firstName',
  last_name: 'lastName',
  phone: 'phone',
  years_experience: 'yearsExperience',
  title: 'title',
  credentials: 'credentials',
  specialties: 'specialties',
  bio: 'bio',
};

// Read the messages of the backend fields as messages of the form fields; a field the form does not show is dropped.
function mapFieldErrors(fieldErrors) {
  return Object.fromEntries(
    Object.entries(fieldErrors ?? {})
      .filter(([key, message]) => BACKEND_FIELD_KEYS[key] && message)
      .map(([key, message]) => [BACKEND_FIELD_KEYS[key], message]),
  );
}

// Own the profile page: the loaded profile, the draft of the form, the changed flag, the save, the photo upload and the result messages.
export function useCoachProfile() {
  // Load the profile once.
  const resource = useRefreshableResource(getCoachProfile);

  // Stored profile and draft of the form; the first answer fills both, and a save replaces both.
  const [profile, setProfile] = useState(null);
  const [draft, setDraft] = useState(null);
  const [source, setSource] = useState(null);
  if (resource.data !== source) {
    setSource(resource.data);
    setProfile(resource.data);
    setDraft(resource.data ? buildCoachProfileDraft(resource.data) : null);
  }

  // The form is changed when the draft differs from the stored profile.
  const dirty = Boolean(draft && profile) && JSON.stringify(draft) !== JSON.stringify(buildCoachProfileDraft(profile));

  // Messages of the local checks by field; the message of a field disappears as soon as that field is edited.
  const [localErrors, setLocalErrors] = useState({});
  // Result messages, the mutation of the save and the mutation of the photo upload.
  const { notice, show } = useActionNotice();
  const saveMutation = useAdminMutation();
  const photoMutation = useAdminMutation();
  // Message of the photo check or of the refusal of the upload.
  const [photoCheckError, setPhotoCheckError] = useState('');

  // Change one field of the draft.
  const setField = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setLocalErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  // Check the draft and send only the changed fields; the answer replaces the profile and the draft, and the greeting follows the new name.
  const save = async () => {
    if (!draft || !profile) return;
    const { errors, changes } = parseCoachProfileDraft(draft, profile);
    setLocalErrors(errors);
    if (Object.keys(errors).length > 0 || Object.keys(changes).length === 0) return;
    const result = await saveMutation.run(() => updateCoachProfile(changes));
    if (!result.ok) return;
    setProfile(result.value);
    setDraft(buildCoachProfileDraft(result.value));
    // Keep the stored session in step with the new name, so the greeting and the avatar change at once.
    const { firstName, lastName, fullName } = result.value;
    const user = { first_name: firstName, last_name: lastName, ...(firstName || lastName ? { full_name: fullName } : {}) };
    updateSession({ user, member: applyUserToMember({ ...user, email: result.value.email }) });
    show('success', result.value.detail || coachProfileText.messages.saved);
  };

  // Check a chosen photo and send it at once; the answer replaces the stored profile while the draft of the form stays as it is.
  const uploadPhoto = async (file) => {
    const message = validateCoachPhoto(file);
    setPhotoCheckError(message);
    if (message || !file) return;
    const result = await photoMutation.run(() => uploadCoachPhoto(file));
    if (!result.ok) return;
    setProfile(result.value);
    show('success', result.value.detail || coachProfileText.messages.photoSaved);
  };

  // The messages of the form fields: the local checks first, then the messages of the backend.
  const serverFieldErrors = mapFieldErrors(saveMutation.fieldErrors);
  const fieldErrors = { ...serverFieldErrors, ...Object.fromEntries(Object.entries(localErrors).filter(([, message]) => message)) };
  // Message under the photo: the local check, otherwise the sentence or the image message of the backend.
  const photoError = photoCheckError || photoMutation.error || photoMutation.fieldErrors.image || '';

  return {
    profile,
    draft,
    dirty,
    loading: resource.loading,
    error: resource.error,
    reload: resource.reload,
    fieldErrors,
    formError: saveMutation.error,
    notice,
    saving: saveMutation.busy,
    uploading: photoMutation.busy,
    photoError,
    setField,
    save,
    uploadPhoto,
  };
}
