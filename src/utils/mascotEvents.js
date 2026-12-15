// Name of the browser event that carries signals from the rest of the application to the mascot.
export const MASCOT_EVENT = 'smartgym:mascot';

// Signals that other parts of the application can send to the mascot.
export const MASCOT_SIGNAL = {
  // A form was submitted and the request was accepted.
  FORM_SUCCESS: 'form-success',
  // A form was submitted but the request failed.
  FORM_ERROR: 'form-error',
  // A form was submitted while some fields still contain invalid values.
  FORM_INVALID: 'form-invalid',
  // The visitor dropped the mascot somewhere on the page.
  PARKED: 'parked',
};

// Send a signal to the mascot; the mascot decides which message to show for it.
export function notifyMascot(signal) {
  // Dispatch a custom event on the window so the sender does not need a reference to the mascot.
  window.dispatchEvent(new CustomEvent(MASCOT_EVENT, { detail: { signal } }));
}
