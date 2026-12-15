// Import React helpers.
import { useEffect, useMemo, useState } from 'react';
// Import shared pieces.
import SmartImage from '../ui/SmartImage';
import AdminField from '../admin-shared/AdminField';
// Import texts.
import { adminCoursesText } from '../../data/admin/adminCourses';

// Cover field of the course form: a small preview of the chosen or the current cover and a file chooser.
export default function CourseCoverField({ id, course, file, error, disabled, onChange }) {
  // Read the texts and the fallback icon of the field.
  const { form, table } = adminCoursesText;
  const { fields, coverHint, coverAlt } = form;
  const { coverFallbackIcon: FallbackIcon } = table;
  // True once the browser could not load the current cover.
  const [failed, setFailed] = useState(false);

  // Address of the preview of the chosen file; browsers without the preview function simply show no preview.
  const previewUrl = useMemo(() => (file && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : ''), [file]);
  // Release the preview address when the file changes or the field closes.
  useEffect(() => () => previewUrl && typeof URL.revokeObjectURL === 'function' && URL.revokeObjectURL(previewUrl), [previewUrl]);

  // Pick the preview: the chosen file first, then the current cover, then a plain icon tile.
  let preview;
  if (previewUrl) {
    preview = <img src={previewUrl} alt={coverAlt} className="size-12 shrink-0 rounded-xl object-cover" />;
  } else if (course?.coverImageUrl && !failed) {
    preview = (
      <span onErrorCapture={() => setFailed(true)} className="block size-12 shrink-0 overflow-hidden rounded-xl bg-gold-soft/60">
        <SmartImage src={course.coverImageUrl} alt={course.title} width={48} height={48} className="size-full object-cover" />
      </span>
    );
  } else {
    preview = (
      <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-xl bg-gold-soft/60 text-2xl text-gold-dark">
        <FallbackIcon />
      </span>
    );
  }

  // Render the preview next to the chooser.
  return (
    <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-3">
      {preview}
      <AdminField id={id} label={fields.cover} hint={coverHint} error={error} className="flex-1">
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled} onChange={(event) => onChange(event.target.files?.[0] ?? null)} className="w-full text-[11px] file:mr-2 file:rounded-full file:border-0 file:bg-gold-soft file:px-3 file:py-1.5 file:text-[11px] file:font-semibold" />
      </AdminField>
    </div>
  );
}
