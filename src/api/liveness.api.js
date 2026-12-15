// Import the HTTP helpers and the error type.
import { ApiError, apiPostForm, apiPostJson } from './httpClient';

// Open a live check. The answer carries the token of the check, the first stage and the prompt to show.
// A token that is missing or empty is a broken answer: the check cannot continue without it, so it is reported as a server problem.
export async function startLivenessCheck({ signal } = {}) {
  // No body is sent: the endpoint only opens a new check.
  const raw = await apiPostJson('/public/liveness/start/', undefined, { signal });
  const token = typeof raw?.token === 'string' ? raw.token : '';
  if (token.trim() === '') throw new ApiError({ status: 502, body: raw ?? null });
  return { token, stage: raw.stage, prompt: raw.prompt };
}

// Send one small camera frame of a running check. The answer holds the current stage, the prompt, whether a face was seen and an optional hint.
export function sendLivenessFrame({ token, frame }, { signal } = {}) {
  // The token and the frame travel together as multipart form data.
  const formData = new FormData();
  formData.append('token', token);
  formData.append('frame', frame, 'frame.jpg');
  return apiPostForm('/public/liveness/frame/', formData, { signal });
}

// Ask the backend whether the final photo is a clear live photo and bind that photo to the token of the check.
export function checkLivePhoto({ photo, token }, { signal } = {}) {
  // The photo and the token travel together as multipart form data.
  const formData = new FormData();
  formData.append('photo', photo, 'selfie.jpg');
  formData.append('liveness_token', token);
  return apiPostForm('/public/photo-check/', formData, { signal });
}
