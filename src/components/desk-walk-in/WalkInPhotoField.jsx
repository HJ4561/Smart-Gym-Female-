// Import React helpers.
import { useEffect, useRef, useState } from 'react';
// Import shared pieces, the camera hook, texts and helpers.
import Button from '../ui/Button';
import { useCameraCapture } from '../../hooks/useCameraCapture';
import { deskWalkInText } from '../../data/desk/walkIn';

// Photo of the new member: taken with the camera of the desk or chosen from a file; the chosen photo is shown with a button to replace it.
// "photo" is the accepted file or null, and "onChange" receives a new file or null.
export default function WalkInPhotoField({ photo, onChange, error }) {
  // Read the texts of the field.
  const { photo: text } = deskWalkInText;
  const { takeIcon: TakeIcon, chooseIcon: ChooseIcon, retakeIcon: RetakeIcon } = text;
  // Camera state and the message of a file that was refused.
  const camera = useCameraCapture();
  const [fileError, setFileError] = useState('');
  const inputRef = useRef(null);
  // Address of the preview of the accepted photo; it is released when the photo changes.
  const [previewUrl, setPreviewUrl] = useState('');
  useEffect(() => {
    if (!photo) {
      setPreviewUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(photo);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  // Accept an image file of an allowed size, otherwise explain what is wrong.
  const handleFile = (event) => {
    const file = event.target.files?.[0];
    // The same file can be chosen again later.
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFileError(text.errors.type);
      return;
    }
    if (file.size >= text.maxBytes) {
      setFileError(text.errors.size);
      return;
    }
    setFileError('');
    onChange(file);
  };

  // Take the still photo from the live preview.
  const capture = async () => {
    const file = await camera.capture();
    if (file) {
      setFileError('');
      onChange(file);
    }
  };

  // The message under the field: a refused file, a camera problem, or the problem of the form.
  const message = fileError || (camera.status === 'error' ? camera.errorMessage : '') || error;
  const live = camera.status === 'live' || camera.status === 'starting';

  // Render the preview, the camera or the two buttons.
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[11px] text-muted">{text.description}</p>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        {/* The camera preview stays mounted so the stream can attach to it; it is hidden until the camera is on. */}
        <div className={live ? 'aspect-3/4 w-40 shrink-0 overflow-hidden rounded-2xl bg-charcoal' : 'hidden'}>
          <video ref={camera.videoRef} aria-label={text.liveLabel} playsInline muted className="size-full -scale-x-100 object-cover" />
        </div>
        {!live && photo && previewUrl && <img src={previewUrl} alt={text.previewAlt} className="aspect-3/4 w-40 shrink-0 rounded-2xl object-cover" />}
        <div className="flex flex-wrap items-center gap-2">
          {live ? (
            <>
              <Button type="button" size="sm" onClick={capture} disabled={camera.status !== 'live'} icon={<TakeIcon aria-hidden="true" className="size-4" />}>
                {text.captureLabel}
              </Button>
              <Button type="button" size="sm" variant="light" onClick={camera.stop}>
                {text.cancelCameraLabel}
              </Button>
            </>
          ) : (
            <>
              <Button type="button" size="sm" variant={photo ? 'light' : 'primary'} onClick={camera.start} icon={photo ? <RetakeIcon aria-hidden="true" className="size-4" /> : <TakeIcon aria-hidden="true" className="size-4" />}>
                {photo ? text.retakeLabel : text.takeLabel}
              </Button>
              <Button type="button" size="sm" variant="light" onClick={() => inputRef.current?.click()} icon={<ChooseIcon aria-hidden="true" className="size-4" />}>
                {text.chooseLabel}
              </Button>
            </>
          )}
          <input ref={inputRef} type="file" accept="image/*" aria-label={text.fileInputLabel} onChange={handleFile} className="sr-only" tabIndex={-1} />
        </div>
      </div>
      {message && (
        <p role="alert" className="text-[11px] font-medium text-red-600">
          {message}
        </p>
      )}
    </div>
  );
}
