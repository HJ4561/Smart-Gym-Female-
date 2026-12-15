// Import React helpers.
import { useEffect, useMemo, useState } from 'react';
// Import shared pieces.
import SmartImage from '../ui/SmartImage';
import AdminField from '../admin-shared/AdminField';
import ConfirmStep from '../admin-shared/ConfirmStep';
// Import texts.
import { adminWebsiteListsText } from '../../data/admin/websiteLists';

// Photo field of the item form: a small preview of the chosen or the current photo, a file chooser and, for an uploaded photo, a button that brings the original back.
export default function ListItemImageField({ id, item, file, error, disabled, busy, resetError, onChange, onResetPhoto }) {
  // Read the texts of the field.
  const { label, hint, alt, resetLabel, resetQuestion, resetConfirmLabel } = adminWebsiteListsText.form.photo;
  // True while the question about the original photo is open.
  const [asking, setAsking] = useState(false);

  // Address of the preview of the chosen file; browsers without the preview function simply show no preview.
  const previewUrl = useMemo(() => (file && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : ''), [file]);
  // Release the preview address when the file changes or the field closes.
  useEffect(() => () => previewUrl && typeof URL.revokeObjectURL === 'function' && URL.revokeObjectURL(previewUrl), [previewUrl]);

  // Put the original photo back and close the question when it worked.
  const confirmReset = async () => {
    await onResetPhoto();
    setAsking(false);
  };

  // Render the preview next to the chooser.
  return (
    <div className="flex flex-col gap-2 sm:col-span-2 lg:col-span-3">
      <div className="flex items-center gap-3">
        <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-alabaster">{previewUrl ? <img src={previewUrl} alt={alt} className="size-full object-cover" /> : <SmartImage src={item?.imageUrl ?? ''} alt={alt} />}</div>
        <AdminField id={id} label={label} hint={hint} error={error} className="flex-1">
          <input type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled} onChange={(event) => onChange(event.target.files?.[0] ?? null)} className="w-full text-[11px] file:mr-2 file:rounded-full file:border-0 file:bg-gold-soft file:px-3 file:py-1.5 file:text-[11px] file:font-semibold" />
        </AdminField>
      </div>
      {item?.hasUploadedImage && !asking && (
        <button type="button" disabled={disabled} onClick={() => setAsking(true)} className="w-fit rounded-full bg-alabaster px-3 py-1.5 text-[11px] font-semibold transition-colors hover:bg-gold-soft disabled:opacity-50">
          {resetLabel}
        </button>
      )}
      {item?.hasUploadedImage && asking && <ConfirmStep question={resetQuestion} confirmLabel={resetConfirmLabel} busy={busy} error={resetError} onConfirm={confirmReset} onCancel={() => setAsking(false)} />}
    </div>
  );
}
