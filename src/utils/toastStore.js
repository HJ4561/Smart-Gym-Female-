// Toast store: one small module that owns every toast on screen, so any file (a hook, an API helper, a component) can call `toast.success(...)` without a provider.

// How long a toast stays, in milliseconds, per kind; an error stays until the person closes it.
export const TOAST_DURATIONS = { success: 4000, info: 4000, warning: 7000, error: Infinity };
// How many toasts are drawn at once; newer toasts appear at once and the older ones wait behind the stack, they are never delayed.
export const TOAST_MAX_VISIBLE = 3;
// How many toasts the store keeps in total; beyond it the least important old toast is dropped.
export const TOAST_MAX_STORED = 6;
// Order in which old toasts are dropped when the store is full: calm kinds first, errors last.
const EVICTION_ORDER = ['success', 'info', 'warning', 'error'];

// Current toasts, newest first.
let toasts = [];
// Functions that want to hear about every change (the Toaster component).
const listeners = new Set();
// Running timers, by toast id; each one remembers when it started and how long is left, so a pause can resume with the time that remained.
const timers = new Map();
// Counter that makes every toast id unique.
let nextId = 1;
// Number of Toaster components that are mounted; the notice hook uses it to know whether a toast will really be seen.
let toasterCount = 0;
// Whether the timers are paused (the pointer is over the stack or the tab is hidden).
let paused = false;

// Tell every listener that the list changed; the list is replaced, never edited, so React sees a new value.
const emit = () => listeners.forEach((listener) => listener());

// Stop and forget the timer of one toast.
const clearTimer = (id) => {
  const timer = timers.get(id);
  if (timer) clearTimeout(timer.handle);
  timers.delete(id);
};

// Start (or restart) the timer of one toast with the time that is left; a toast with no end (an error) gets no timer.
const startTimer = (id, remaining) => {
  clearTimer(id);
  if (!Number.isFinite(remaining) || paused) {
    // Keep the remaining time so a later resume can use it.
    if (Number.isFinite(remaining)) timers.set(id, { handle: null, remaining, startedAt: 0 });
    return;
  }
  const handle = setTimeout(() => dismissToast(id), remaining);
  timers.set(id, { handle, remaining, startedAt: Date.now() });
};

// Remove one toast now.
export function dismissToast(id) {
  // Without an id every toast goes.
  if (id === undefined) {
    [...timers.keys()].forEach(clearTimer);
    toasts = [];
    emit();
    return;
  }
  clearTimer(id);
  toasts = toasts.filter((item) => item.id !== id);
  emit();
}

// Drop the least important old toast when the store is full.
const makeRoom = () => {
  while (toasts.length > TOAST_MAX_STORED) {
    // Look for the oldest toast of the calmest kind that exists.
    const victim = EVICTION_ORDER.map((type) => [...toasts].reverse().find((item) => item.type === type)).find(Boolean);
    dismissToast(victim.id);
  }
};

// Show a toast of a kind; the same message that is already on screen is merged into one toast with a counter.
function show(type, message, options = {}) {
  const duration = options.duration ?? TOAST_DURATIONS[type];
  // Update a toast that already exists (for example "Uploading..." becomes "Uploaded").
  if (options.id !== undefined && toasts.some((item) => item.id === options.id)) {
    toasts = toasts.map((item) => (item.id === options.id ? { ...item, type, message, description: options.description, duration, key: item.key + 1 } : item));
    startTimer(options.id, duration);
    emit();
    return options.id;
  }
  // Merge a repeated message: the counter grows, the toast moves to the front and its timer starts again.
  const twin = toasts.find((item) => item.type === type && item.message === message && item.description === options.description);
  if (twin) {
    toasts = [{ ...twin, count: twin.count + 1, key: twin.key + 1 }, ...toasts.filter((item) => item.id !== twin.id)];
    startTimer(twin.id, duration);
    emit();
    return twin.id;
  }
  // Add the new toast at the front at once; nothing waits in a queue.
  const id = options.id ?? nextId++;
  toasts = [{ id, type, message, description: options.description, duration, count: 1, key: 0 }, ...toasts];
  startTimer(id, duration);
  makeRoom();
  emit();
  return id;
}

// Pause every timer, for example while the pointer is over the stack, so the person can read.
export function pauseToasts() {
  if (paused) return;
  paused = true;
  timers.forEach((timer, id) => {
    if (!timer.handle) return;
    clearTimeout(timer.handle);
    timers.set(id, { handle: null, remaining: Math.max(0, timer.remaining - (Date.now() - timer.startedAt)), startedAt: 0 });
  });
}

// Start every paused timer again with the time that was left.
export function resumeToasts() {
  if (!paused) return;
  paused = false;
  [...timers.entries()].forEach(([id, timer]) => startTimer(id, timer.remaining));
}

// The public calls.
export const toast = {
  success: (message, options) => show('success', message, options),
  info: (message, options) => show('info', message, options),
  warning: (message, options) => show('warning', message, options),
  error: (message, options) => show('error', message, options),
  dismiss: dismissToast,
};

// Subscribe to changes; the returned function stops the subscription (the shape React's useSyncExternalStore expects).
export const subscribeToasts = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// Read the current list.
export const getToasts = () => toasts;

// A Toaster tells the store when it mounts and unmounts.
export const registerToaster = () => {
  toasterCount += 1;
  return () => {
    toasterCount -= 1;
  };
};

// Whether at least one Toaster is mounted, so a toast would really be seen.
export const hasToaster = () => toasterCount > 0;

// Forget everything; tests call this between cases.
export const resetToasts = () => {
  dismissToast();
  paused = false;
  nextId = 1;
};
