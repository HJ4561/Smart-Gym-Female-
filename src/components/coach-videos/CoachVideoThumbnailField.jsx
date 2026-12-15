// Import React helpers.
import { useRef } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import { coachVideosText } from '../../data/coach/videos';

// Controls of the thumbnail of a video: a tag that tells whether the still is the original or an uploaded one, and an upload button.
// "onUpload" receives the chosen file; a refusal message shows under the button.
export default function CoachVideoThumbnailField({ video, busy, error, onUpload }) {
  // Read the texts of the field and keep a reference to the hidden file input.
  const { thumbnail } = coachVideosText.form;
  const inputRef = useRef(null);

  // Send the chosen file on and clear the input so the same file can be chosen again.
  const handleChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) onUpload(file);
  };

  // Render the tag, the button and the hint.
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{thumbnail.title}</p>
      <span className="w-fit rounded-md bg-gold-soft px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-gold-dark">{video.hasOwnThumbnail ? thumbnail.own : thumbnail.original}</span>
      {!video.thumbnailUrl && <span className="text-[11px] text-muted">{thumbnail.none}</span>}
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" aria-label={thumbnail.inputLabel} onChange={handleChange} disabled={busy} className="sr-only" tabIndex={-1} />
      <Button type="button" size="xs" variant="soft" className="w-fit" disabled={busy} onClick={() => inputRef.current?.click()}>
        {busy ? thumbnail.uploading : thumbnail.upload}
      </Button>
      <span className="text-[10px] text-muted">{thumbnail.hint}</span>
      {error && (
        <span role="alert" className="text-[10.5px] font-semibold text-red-600">
          {error}
        </span>
      )}
    </div>
  );
}
