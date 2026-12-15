// Name of the browser event that tells the admin frame to reload the number of waiting approvals.
const EVENT_NAME = 'smartgym:approvals-changed';

// Tell the admin frame that a request was decided, so the badge of the sidebar is refreshed at once.
export function notifyApprovalsChanged() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENT_NAME));
}

// Listen for decisions; the returned function removes the listener.
export function onApprovalsChanged(listener) {
  window.addEventListener(EVENT_NAME, listener);
  return () => window.removeEventListener(EVENT_NAME, listener);
}
