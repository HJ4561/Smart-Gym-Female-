// The moves of a live check in the order the member performs them; the progress indicator draws one dot per move.
export const LIVENESS_MOVES = ['straight', 'turn1', 'turn2'];

// Number of finished moves for every stage the backend is known to send.
const PROGRESS_OF_STAGE = { straight: 0, turn1: 1, turn2: 2, done: 3 };

// Tell whether a value is a plain object: not null and not a list.
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

// Read a text; anything else gives an empty text.
const asText = (value) => (typeof value === 'string' ? value : '');

// Turn the answer of the start call or of a frame call into the model the screen uses. Any value is accepted and nothing throws.
// The progress is null for a stage that is not known, so the screen keeps the previous progress and still shows the prompt of the backend.
export function buildLivenessStep(raw) {
  const source = isObject(raw) ? raw : {};
  const stage = asText(source.stage);
  const knownStage = Object.prototype.hasOwnProperty.call(PROGRESS_OF_STAGE, stage);
  return {
    stage,
    prompt: asText(source.prompt),
    // The start answer has no face key; a face counts as visible until a frame answer says otherwise.
    faceVisible: 'face' in source ? source.face === true : true,
    hint: asText(source.hint),
    hintCode: asText(source.hint_code),
    done: stage === 'done',
    progress: knownStage ? PROGRESS_OF_STAGE[stage] : null,
  };
}

// Turn the answer of the photo check into the model the screen uses. Only an answer that is ok and live counts as accepted.
export function buildPhotoCheck(raw) {
  return { accepted: isObject(raw) && raw.ok === true && raw.live === true };
}
