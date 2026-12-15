// Import React helpers.
import { useEffect, useMemo } from 'react';
// Import shared pieces.
import SmartImage from '../ui/SmartImage';
import FieldShell from '../ui/FieldShell';
// Import texts and helpers.
import { profileText } from '../../data/member/profile';
import { getInitials } from '../../utils/getInitials';

// Photo field of the profile edit form: the current photo or the first initial, a preview of the chosen file and the buttons to choose or drop it.
export default function ProfileAvatarField({ id, name, currentPhotoUrl, file, error, disabled, onChoose, onClear }) {
  // Read the texts and the icon of the field.
  const { fields, photo } = profileText.edit;
  const { chooseIcon: ChooseIcon } = photo;

  // Address of the preview of the chosen file; browsers without the preview function simply show no preview.
  const previewUrl = useMemo(() => (file && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : ''), [file]);
  // Release the preview address when the file is replaced or the field closes.
  useEffect(() => () => previewUrl && typeof URL.revokeObjectURL === 'function' && URL.revokeObjectURL(previewUrl), [previewUrl]);

  // Pick the picture: the chosen file first, then the current photo, then the first initial of the name.
  let picture;
  if (previewUrl) {
    picture = <img src={previewUrl} alt={photo.previewAlt} className="size-14 shrink-0 rounded-2xl object-cover" />;
  } else if (currentPhotoUrl) {
    picture = <SmartImage src={currentPhotoUrl} alt={photo.currentAlt} className="size-14 shrink-0 rounded-2xl" />;
  } else {
    picture = (
      <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gold text-2xl font-extrabold text-white">
        {getInitials(name).slice(0, 1)}
      </span>
    );
  }

  // Render the picture, the chooser, the optional drop button and the hint.
  return (
    <FieldShell id={id} error={error} className="sm:col-span-2">
      <span className="text-[11px] font-semibold text-charcoal">{fields.photo}</span>
      <div className="flex items-center gap-3">
        {picture}
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            {/* The file input is hidden visually; its label acts as the button and keeps the keyboard focus ring. */}
            <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-gold-soft px-3.5 text-xs font-bold text-charcoal transition-colors focus-within:ring-2 focus-within:ring-gold/60 hover:bg-gold has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60">
              <ChooseIcon aria-hidden="true" className="size-3.5" />
              {photo.chooseLabel}
              <input
                id={id}
                type="file"
                accept={photo.accept}
                disabled={disabled}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                onChange={(event) => {
                  // Hand the chosen file over and clear the input, so choosing the same file again still triggers a change.
                  onChoose(event.target.files?.[0] ?? null);
                  event.target.value = '';
                }}
                className="sr-only"
              />
            </label>
            {/* The choice can be dropped before saving. */}
            {file && (
              <button type="button" disabled={disabled} onClick={onClear} className="text-[11px] font-bold text-gold-deep hover:underline disabled:opacity-60">
                {photo.removeChoiceLabel}
              </button>
            )}
          </div>
          <p className="text-[11px] text-muted">{photo.hint}</p>
        </div>
      </div>
    </FieldShell>
  );
}
