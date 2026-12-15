// Import React helpers.
import { useRef } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import MemberAvatar from '../member-shared/MemberAvatar';
import StatusPill from '../member-shared/StatusPill';
// Import texts.
import { coachProfileText } from '../../data/coach/profile';

// Photo field of the profile: a round photo (the initials while there is none), the "Change photo" button with a hidden file input, the hint and the error text.
// A chosen file is handed over at once; the input is cleared afterwards so the same file can be chosen again.
export default function CoachPhotoField({ name, photoUrl, uploading, error, onChoose }) {
  // Reference of the hidden file input.
  const inputRef = useRef(null);
  // Read the texts of the field.
  const { changeLabel, uploadedLabel, hint, uploadingLabel, label, allowedTypes } = coachProfileText.photo;

  // Hand the chosen file over and clear the input.
  const handleChange = (event) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = '';
    if (file) onChoose(file);
  };

  // Render the photo, the button and the texts.
  return (
    <div className="flex items-center gap-3">
      {/* The photo; a spinner covers it while a new photo is on its way. */}
      <span className="relative shrink-0">
        <MemberAvatar name={name} photoUrl={photoUrl} className="size-16 text-base" />
        {uploading && (
          <span role="status" aria-label={uploadingLabel} className="absolute inset-0 grid place-items-center rounded-full bg-charcoal/50 text-gold">
            <Spinner className="size-5" />
          </span>
        )}
      </span>
      <div className="flex min-w-0 flex-col items-start gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{label}</p>
          {photoUrl && <StatusPill tone="success">{uploadedLabel}</StatusPill>}
        </div>
        <Button type="button" variant="soft" size="xs" disabled={uploading} onClick={() => inputRef.current?.click()}>
          {changeLabel}
        </Button>
        <input ref={inputRef} type="file" accept={allowedTypes.join(',')} onChange={handleChange} tabIndex={-1} aria-hidden="true" className="hidden" />
        <p className="text-[10px] text-muted">{hint}</p>
        {error && (
          <p role="alert" className="text-[11px] font-medium text-red-600">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
