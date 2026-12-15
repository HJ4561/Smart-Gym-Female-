// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import PanelCard from '../member-shared/PanelCard';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
import NutritionistPhotoField from '../admin-nutrition/NutritionistPhotoField';
// Import the texts and the helpers that read and check the fields.
import { nutritionProfileText } from '../../data/nutritionPortal/profile';
import { buildNutritionistDraft } from '../../utils/buildAdminNutritionistModel';
import { parseWhole, parseDecimal } from '../../utils/parseFormNumber';
import { validateImageFile } from '../../utils/buildImageForm';

// Split a comma separated text into trimmed, non-empty values without duplicates.
const splitSpecialties = (text) => [...new Set(text.split(',').map((item) => item.trim()).filter(Boolean))];

// Check the draft of the profile; the result is { error: { field: text } } or { values } with numbers as numbers (null when a number is left empty).
function parseProfileDraft(draft) {
  const { limits, errors: texts } = nutritionProfileText.form;
  const errors = {};
  const title = draft.title.trim();
  const credentials = draft.credentials.trim();
  const bio = draft.bio.trim();
  if (title.length > limits.title) errors.title = texts.titleLong;
  if (credentials.length > limits.credentials) errors.credentials = texts.credentialsLong;
  if (bio.length > limits.bio) errors.bio = texts.bioLong;

  // The fee is optional; when it is filled it must be a number with at most two decimals within the limits.
  let hourlyRate = null;
  if (draft.hourlyRate.trim() !== '') {
    hourlyRate = parseDecimal(draft.hourlyRate);
    if (hourlyRate === null || hourlyRate > limits.maxRate) errors.hourlyRate = texts.feeInvalid;
  }
  // The years of experience are optional; when they are filled they must be a whole number within the limits.
  let yearsExperience = null;
  if (draft.yearsExperience.trim() !== '') {
    yearsExperience = parseWhole(draft.yearsExperience);
    if (yearsExperience === null || yearsExperience > limits.maxYears) errors.yearsExperience = texts.yearsInvalid;
  }
  const specialties = splitSpecialties(draft.specialties);
  if (specialties.length > limits.specialties) errors.specialties = texts.specialtiesMany;
  else if (specialties.some((item) => item.length > limits.specialtyLength)) errors.specialties = texts.specialtiesLong;

  if (Object.keys(errors).length) return { error: errors };
  return { values: { title, credentials, bio, hourlyRate, yearsExperience, specialties } };
}

// Public profile of the nutritionist: the switch for taking new clients, the photo and the fields that members read.
// The switch applies at once; the rest is sent for approval with one button, and the sentence below it shows the live profile.
export default function ProfileForm({ profile, pending, busy, error, fieldErrors, acceptingBusy, onToggleAccepting, onSubmit }) {
  // Read the texts of the form.
  const { title, accepting, photoHint, fields, placeholders, submit, saving, liveNow, waiting, limits } = nutritionProfileText.form;
  // Text draft of the fields, the chosen photo and the messages of the local checks.
  const [draft, setDraft] = useState(() => buildNutritionistDraft(profile));
  const [file, setFile] = useState(null);
  const [localErrors, setLocalErrors] = useState({});
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field, key = field) => localErrors[field] || fieldErrors[key] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };
  // Check a chosen photo before it is kept.
  const choosePhoto = (chosen) => {
    const message = validateImageFile(chosen);
    setLocalErrors((current) => ({ ...current, photo: message }));
    setFile(message ? null : chosen);
  };

  // Check the draft and the photo; hand them over only when everything is valid, and forget the photo once it was sent.
  const handleSubmit = async (event) => {
    event.preventDefault();
    const result = parseProfileDraft(draft);
    if (result.error) {
      setLocalErrors(result.error);
      return;
    }
    setLocalErrors({});
    const sent = await onSubmit({ values: result.values, file });
    if (sent) setFile(null);
  };

  // Render the card with the switch, the photo and the fields.
  return (
    <PanelCard className="flex flex-col gap-3">
      <h2 className="sr-only">{title}</h2>
      <label className="flex w-fit items-center gap-2 text-xs font-semibold">
        <input type="checkbox" checked={profile.accepting} disabled={acceptingBusy} onChange={(event) => onToggleAccepting(event.target.checked)} className="size-4 accent-gold-dark" />
        {accepting}
      </label>
      {pending && <p role="status" className="rounded-xl bg-gold-soft/70 p-2.5 text-[10.5px] font-semibold text-gold-deep">{waiting}</p>}
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2">
        <NutritionistPhotoField id="profile-photo" item={profile} file={file} hint={photoHint} error={errorOf('photo', 'image')} disabled={busy} onChange={choosePhoto} />
        <AdminField id="profile-title" rule={{ kind: 'text', maxLength: limits.title }} label={fields.title} error={errorOf('title')}>
          <input type="text" value={draft.title} onChange={change('title')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="profile-credentials" rule={{ kind: 'text', maxLength: limits.credentials }} label={fields.credentials} error={errorOf('credentials')}>
          <input type="text" value={draft.credentials} placeholder={placeholders.credentials} onChange={change('credentials')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="profile-years" rule={{ kind: 'integer', maxLength: 2, max: limits.maxYears }} label={fields.years} error={errorOf('yearsExperience', 'years_experience')}>
          <input type="text" inputMode="numeric" value={draft.yearsExperience} onChange={change('yearsExperience')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="profile-fee" rule={{ kind: 'decimal', maxLength: 8, decimals: 2, max: limits.maxRate }} label={fields.fee} error={errorOf('hourlyRate', 'hourly_rate')}>
          <input type="text" inputMode="decimal" value={draft.hourlyRate} onChange={change('hourlyRate')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="profile-specialties" rule={{ kind: 'text', maxLength: 400 }} label={fields.specialties} error={errorOf('specialties')} className="sm:col-span-2">
          <input type="text" value={draft.specialties} onChange={change('specialties')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="profile-bio" rule={{ kind: 'multiline', maxLength: limits.bio }} label={fields.bio} error={errorOf('bio')} className="sm:col-span-2">
          <textarea rows={4} value={draft.bio} onChange={change('bio')} disabled={busy} className={adminTextareaClass} />
        </AdminField>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <Button type="submit" size="sm" disabled={busy}>
            {busy ? saving : submit}
          </Button>
          <p className="text-[10.5px] text-muted">{liveNow(profile)}</p>
        </div>
      </form>
    </PanelCard>
  );
}
