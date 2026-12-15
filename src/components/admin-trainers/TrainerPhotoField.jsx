// Import React helpers.
import { useEffect, useMemo, useState } from 'react';
// Import shared pieces.
import SmartImage from '../ui/SmartImage';
import AdminField from '../admin-shared/AdminField';
import InitialsBadge from '../admin-shared/InitialsBadge';
// Import texts.
import { adminTrainersText } from '../../data/admin/trainers';

// Photo field of the trainer form: a small preview of the chosen or the current photo and a file chooser.
export default function TrainerPhotoField({ id, trainer, file, error, disabled, onChange }) {
  // Read the texts of the field.
  const { fields, photoHint, photoAlt } = adminTrainersText.form;
  // True once the browser could not load the current photo.
  const [failed, setFailed] = useState(false);

  // Address of the preview of the chosen file; browsers without the preview function simply show no preview.
  const previewUrl = useMemo(() => (file && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : ''), [file]);
  // Release the preview address when the file changes or the field closes.
  useEffect(() => () => previewUrl && typeof URL.revokeObjectURL === 'function' && URL.revokeObjectURL(previewUrl), [previewUrl]);

  // Pick the preview: the chosen file first, then the current photo, then the initials of the trainer.
  let preview;
  if (previewUrl) {
    preview = <img src={previewUrl} alt={photoAlt} className="size-12 shrink-0 rounded-full object-cover" />;
  } else if (trainer?.photoUrl && !failed) {
    preview = (
      <span onErrorCapture={() => setFailed(true)} className="block size-12 shrink-0 overflow-hidden rounded-full bg-gold-soft">
        <SmartImage src={trainer.photoUrl} alt={trainer.fullName} width={48} height={48} className="size-full object-cover" />
      </span>
    );
  } else {
    preview = <InitialsBadge name={trainer?.fullName ?? ''} className="size-12 text-sm" />;
  }

  // Render the preview next to the chooser.
  return (
    <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-3">
      {preview}
      <AdminField id={id} label={fields.photo} hint={photoHint} error={error} className="flex-1">
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled} onChange={(event) => onChange(event.target.files?.[0] ?? null)} className="w-full text-[11px] file:mr-2 file:rounded-full file:border-0 file:bg-gold-soft file:px-3 file:py-1.5 file:text-[11px] file:font-semibold" />
      </AdminField>
    </div>
  );
}
