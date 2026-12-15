// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the camera hook, the API calls and the error type.
import { useCameraCapture } from './useCameraCapture';
import { checkLivePhoto, sendLivenessFrame, startLivenessCheck } from '../api/liveness.api';
import { ApiError } from '../api/httpClient';
// Import the pure helpers and the texts.
import { buildLivenessStep, buildPhotoCheck } from '../utils/buildLivenessModel';
import { liveSelfieText, selfieStep } from '../data/join';

// Pause between the answer of one frame and the next frame, so slow connections never pile up requests.
export const FRAME_DELAY_MS = 700;
// Longest time a live check may run before it is stopped.
export const CHECK_TIMEOUT_MS = 90000;
// Number of failed frame requests in a row after which the check is stopped.
export const MAX_FRAME_FAILURES = 3;
// Longest side of a frame in pixels and the JPEG quality of a frame; the backend only asks for one small camera frame.
const FRAME_MAX_SIDE = 480;
const FRAME_QUALITY = 0.6;

// What the guide shows before the first answer of the backend has arrived.
const EMPTY_GUIDE = { prompt: '', hint: '', faceVisible: true, progress: 0 };

// Read the sentence of an ApiError, or an empty text for every other error and for a failure that never reached the server.
const backendSentence = (error) => (error instanceof ApiError && error.status !== 0 && error.detail ? error.detail : '');

// Tell whether an error is the "too many requests" answer of the backend.
const isRateLimited = (error) => error instanceof ApiError && error.status === 429;

// Own the whole live face check: camera, guided frames, the final photo and its verification.
// The phases are idle, starting, checking, ready, verifying, verified and failed; every phase has one meaning and one way out.
export function useLiveSelfie() {
  // Camera that shows the preview, captures the small frames and takes the final photo.
  const camera = useCameraCapture();
  const { videoRef, start: startCamera, stop: stopCamera, capture, captureFrame } = camera;
  // Current phase of the check; the reference is read by callbacks that must not see an outdated phase.
  const [phase, setPhase] = useState('idle');
  const phaseRef = useRef('idle');
  // Prompt, hint, face flag and progress shown under the camera frame.
  const [guide, setGuide] = useState(EMPTY_GUIDE);
  // Message of the last failure; it is empty when the camera hook owns the message.
  const [message, setMessage] = useState('');
  // Token of the running check; the state is exposed, the reference is read inside the frame loop.
  const [token, setToken] = useState('');
  const tokenRef = useRef('');
  // The accepted photo together with the token it is bound to.
  const [photo, setPhoto] = useState(null);
  // Controller of the start call or of the photo verification that is running right now.
  const operationRef = useRef(null);

  // Change the phase and keep the reference in step with it.
  const moveTo = useCallback((next) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  // Forget the token of the check.
  const forgetToken = useCallback(() => {
    tokenRef.current = '';
    setToken('');
  }, []);

  // Cancel the start call or the photo verification that is running.
  const cancelOperation = useCallback(() => {
    operationRef.current?.abort();
    operationRef.current = null;
  }, []);

  // End the check with a message: stop everything, release the camera and forget the token and the photo.
  const failWith = useCallback(
    (text) => {
      cancelOperation();
      stopCamera();
      forgetToken();
      setPhoto(null);
      setMessage(text);
      moveTo('failed');
    },
    [cancelOperation, stopCamera, forgetToken, moveTo],
  );

  // Open the camera, open the live check and begin the guided frames.
  const start = useCallback(async () => {
    // A check can only begin from the start state or after a failure.
    if (phaseRef.current !== 'idle' && phaseRef.current !== 'failed') return;
    moveTo('starting');
    setMessage('');
    setGuide(EMPTY_GUIDE);
    setPhoto(null);
    const controller = new AbortController();
    operationRef.current = controller;

    const cameraReady = await startCamera();
    // The member left or restarted while the camera was opening: release what was just opened.
    if (controller.signal.aborted) {
      stopCamera();
      return;
    }
    // The camera hook already holds the message of the camera problem.
    if (!cameraReady) {
      moveTo('failed');
      return;
    }

    try {
      const answer = await startLivenessCheck({ signal: controller.signal });
      if (controller.signal.aborted) return;
      tokenRef.current = answer.token;
      setToken(answer.token);
      const first = buildLivenessStep(answer);
      setGuide({ prompt: first.prompt, hint: first.hint, faceVisible: first.faceVisible, progress: first.progress ?? 0 });
      moveTo('checking');
    } catch (error) {
      if (error?.name === 'AbortError' || controller.signal.aborted) return;
      failWith(isRateLimited(error) && error.detail ? error.detail : liveSelfieText.errors.start);
    }
  }, [startCamera, stopCamera, moveTo, failWith]);

  // Run the frame loop while the phase is checking: one frame at a time, a pause after every answer, and a limit on the whole check.
  useEffect(() => {
    if (phase !== 'checking') return undefined;
    // One controller per check; it cancels the request in flight when the loop ends.
    const controller = new AbortController();
    // The one pending timer of the loop, the flag that tells a request is in flight and the count of failures in a row.
    let timer = null;
    let inFlight = false;
    let stopped = false;
    let failures = 0;

    // Plan the next round.
    const schedule = (delay) => {
      if (stopped) return;
      timer = setTimeout(runRound, delay);
    };

    // Capture one frame, send it and apply the answer; the result tells whether another round follows.
    const attemptRound = async () => {
      const frame = await captureFrame({ maxSide: FRAME_MAX_SIDE, quality: FRAME_QUALITY });
      if (stopped) return false;
      // The video has no frame yet: try again after the pause.
      if (!frame) return true;
      try {
        const raw = await sendLivenessFrame({ token: tokenRef.current, frame }, { signal: controller.signal });
        if (stopped) return false;
        failures = 0;
        const next = buildLivenessStep(raw);
        // An unknown stage keeps the previous progress and a missing prompt keeps the previous prompt.
        setGuide((previous) => ({
          prompt: next.prompt || previous.prompt,
          hint: next.hint,
          faceVisible: next.faceVisible,
          progress: next.progress ?? previous.progress,
        }));
        if (next.done) {
          moveTo('ready');
          return false;
        }
        return true;
      } catch (error) {
        // A cancelled request belongs to a loop that has already ended.
        if (stopped || error?.name === 'AbortError') return false;
        // Too many requests: stop at once with the sentence of the backend.
        if (isRateLimited(error)) {
          failWith(error.detail || liveSelfieText.errors.connection);
          return false;
        }
        failures += 1;
        if (failures >= MAX_FRAME_FAILURES) {
          failWith(liveSelfieText.errors.connection);
          return false;
        }
        return true;
      }
    };

    // One round of the loop; nothing is sent while the browser tab is hidden.
    async function runRound() {
      timer = null;
      if (stopped || document.visibilityState === 'hidden') return;
      inFlight = true;
      const again = await attemptRound();
      inFlight = false;
      if (again) schedule(FRAME_DELAY_MS);
    }

    // Continue as soon as the tab is visible again, unless a round is already planned or running.
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && !timer && !inFlight && !stopped) schedule(0);
    };
    document.addEventListener('visibilitychange', handleVisibility);

    // The whole check must end within the time limit.
    const deadline = setTimeout(() => {
      if (!stopped) failWith(liveSelfieText.errors.timeout);
    }, CHECK_TIMEOUT_MS);

    schedule(0);

    return () => {
      stopped = true;
      clearTimeout(timer);
      clearTimeout(deadline);
      controller.abort();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [phase, captureFrame, failWith, moveTo]);

  // Take the final photo after the check is passed and let the backend verify it.
  const takePhoto = useCallback(async () => {
    // The photo can only be taken once the check is passed.
    if (phaseRef.current !== 'ready') return;
    moveTo('verifying');
    setMessage('');
    const controller = new AbortController();
    operationRef.current = controller;

    // Capturing releases the camera; a missing photo ends the check and the camera hook provides the message.
    const file = await capture();
    if (controller.signal.aborted) return;
    if (!file) {
      failWith('');
      return;
    }

    try {
      const answer = await checkLivePhoto({ photo: file, token: tokenRef.current }, { signal: controller.signal });
      if (controller.signal.aborted) return;
      // Only a photo that is ok and live is accepted.
      if (!buildPhotoCheck(answer).accepted) {
        failWith(liveSelfieText.errors.notAccepted);
        return;
      }
      setPhoto({ file, token: tokenRef.current });
      operationRef.current = null;
      moveTo('verified');
    } catch (error) {
      if (error?.name === 'AbortError' || controller.signal.aborted) return;
      // A message about the photo or a limit message of the backend is shown as it is; anything else gets the generic text.
      const photoMessage = error instanceof ApiError ? [].concat(error.fieldErrors?.photo ?? []).join(' ') : '';
      failWith(photoMessage || (isRateLimited(error) && error.detail ? error.detail : liveSelfieText.errors.photoCheck));
    }
  }, [capture, failWith, moveTo]);

  // Cancel everything, release the camera and return to the start state; the member presses "Retake" to reach it.
  const reset = useCallback(() => {
    cancelOperation();
    stopCamera();
    forgetToken();
    setPhoto(null);
    setMessage('');
    setGuide(EMPTY_GUIDE);
    moveTo('idle');
  }, [cancelOperation, stopCamera, forgetToken, moveTo]);

  // Cancel a running request when the member leaves; the camera hook releases the camera itself.
  useEffect(() => cancelOperation, [cancelOperation]);

  // The message shown after a failure: the own message of the check first, then the one of the camera, then a generic camera text.
  const errorMessage = phase === 'failed' ? message || camera.errorMessage || selfieStep.errors.failed : '';

  return {
    videoRef,
    phase,
    prompt: guide.prompt,
    hint: guide.hint,
    progress: guide.progress,
    faceVisible: guide.faceVisible,
    errorMessage,
    token,
    photo,
    start,
    takePhoto,
    reset,
  };
}
