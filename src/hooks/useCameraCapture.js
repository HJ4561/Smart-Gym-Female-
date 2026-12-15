// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the camera messages.
import { selfieStep } from '../data/join';

// The backend accepts photos under 4 MB.
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
// Longest side of the captured photo in pixels; it keeps the file small without hurting recognition.
const MAX_PHOTO_SIDE = 1280;
// Width divided by height of the saved photo; it must match the aspect-[3/4] frame of SelfieStep.
const PHOTO_ASPECT = 3 / 4;
// JPEG qualities tried from best to smallest until the file fits the size limit.
const QUALITIES = [0.9, 0.8, 0.7, 0.6, 0.5];

// Find the largest centred rectangle of the video frame that has the aspect ratio of the selfie frame.
// The member sees exactly this area in the preview, so exactly this area is saved.
export function getCropRect(videoWidth, videoHeight) {
  // A frame wider than the target keeps its full height and loses equal parts on the left and the right.
  if (videoWidth / videoHeight > PHOTO_ASPECT) {
    const sw = Math.round(videoHeight * PHOTO_ASPECT);
    return { sx: Math.floor((videoWidth - sw) / 2), sy: 0, sw, sh: videoHeight };
  }
  // A narrower frame keeps its full width and loses equal parts on the top and the bottom.
  const sh = Math.round(videoWidth / PHOTO_ASPECT);
  return { sx: 0, sy: Math.floor((videoHeight - sh) / 2), sw: videoWidth, sh };
}

// Draw the centred crop of the current video frame onto a new canvas, or return null when the video has no frame yet.
// The crop is scaled down so its longest side does not exceed the limit; it is never enlarged.
// It is drawn without mirroring: the preview is mirrored for the member, but every file shows the real orientation.
function drawCrop(video, maxSide) {
  if (!video || !video.videoWidth) return null;
  // Keep only the area the member saw in the frame.
  const { sx, sy, sw, sh } = getCropRect(video.videoWidth, video.videoHeight);
  const scale = Math.min(1, maxSide / Math.max(sw, sh));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(sw * scale);
  canvas.height = Math.round(sh * scale);
  canvas.getContext('2d').drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  return canvas;
}

// Encode the canvas as one JPEG blob of the given quality; the answer is null when the browser cannot encode it.
function canvasToBlob(canvas, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
}

// Encode the canvas as a JPEG file that is smaller than the allowed size, or return null when none fits.
async function encodeCanvas(canvas) {
  for (const quality of QUALITIES) {
    const blob = await canvasToBlob(canvas, quality);
    if (blob && blob.size < MAX_PHOTO_BYTES) {
      return new File([blob], 'selfie.jpg', { type: 'image/jpeg' });
    }
  }
  return null;
}

// Open the front camera, show it in a video element and capture a still photo from it.
export function useCameraCapture() {
  // Reference to the video element that shows the live preview.
  const videoRef = useRef(null);
  // Reference to the running camera stream so it can be stopped.
  const streamRef = useRef(null);
  // Camera state: idle, starting, live or error.
  const [status, setStatus] = useState('idle');
  // Message shown when the camera cannot be used.
  const [errorMessage, setErrorMessage] = useState('');

  // Switch the camera off.
  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStatus('idle');
  }, []);

  // Ask for permission and start the live preview; the answer tells whether the camera is live, and the message of a failure is kept in errorMessage.
  const start = useCallback(async () => {
    setErrorMessage('');
    // The camera API only exists in secure contexts of modern browsers.
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMessage(selfieStep.errors.unsupported);
      setStatus('error');
      return false;
    }
    setStatus('starting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setStatus('live');
      return true;
    } catch (error) {
      // Distinguish a blocked permission from any other camera problem.
      const denied = error?.name === 'NotAllowedError' || error?.name === 'SecurityError';
      setErrorMessage(denied ? selfieStep.errors.denied : selfieStep.errors.failed);
      setStatus('error');
      return false;
    }
  }, []);

  // Take a still photo from the live preview and return it as a JPEG file (or null on failure).
  const capture = useCallback(async () => {
    const canvas = drawCrop(videoRef.current, MAX_PHOTO_SIDE);
    if (!canvas) return null;
    const file = await encodeCanvas(canvas);
    if (!file) {
      setErrorMessage(selfieStep.errors.tooLarge);
      return null;
    }
    // Release the camera as soon as the photo has been captured.
    stop();
    return file;
  }, [stop]);

  // Take one small frame from the live preview without switching the camera off; it returns a JPEG file named frame.jpg, or null when there is no frame yet or it cannot be encoded.
  const captureFrame = useCallback(async ({ maxSide, quality }) => {
    try {
      const canvas = drawCrop(videoRef.current, maxSide);
      if (!canvas) return null;
      const blob = await canvasToBlob(canvas, quality);
      return blob ? new File([blob], 'frame.jpg', { type: 'image/jpeg' }) : null;
    } catch {
      return null;
    }
  }, []);

  // Make sure the camera is released when the member leaves the page.
  useEffect(() => stop, [stop]);

  return { videoRef, status, errorMessage, start, stop, capture, captureFrame };
}
