// Import React helpers.
import { useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { getCoachHours, saveCoachHours } from '../api/coachHours.api';
import { applyFirstDayToAll, validateWeek } from '../utils/buildWeekWindows';
import { coachHoursText } from '../data/coach/hours';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useRefreshableResource } from './useRefreshableResource';

// Number of windows a day may hold.
const { maxWindows } = coachHoursText.editor;

// Turn the trainer of the hours endpoint into the draft of the editor: the two switches and a copy of the week.
function buildDraft(trainer) {
  return {
    accepting: trainer.accepting,
    offers1on1: trainer.offers1on1,
    week: trainer.week.map((day) => ({ windows: day.windows.map((window) => ({ ...window })) })),
  };
}

// Check one day of a week with the shared check; the other days are left empty so only this day can break a rule.
function validateDay(week, dayIndex) {
  return validateWeek(week.map((day, index) => (index === dayIndex ? day : { windows: [] })));
}

// Own the My Hours page: the loaded hours, the draft of the editor, the changed flag, the checks, the save and the result messages.
export function useCoachHours() {
  // Load the hours once.
  const resource = useRefreshableResource(getCoachHours);

  // Saved hours and the draft; an answer of the server (the first load or a save) replaces both, so the page is not changed afterwards.
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [source, setSource] = useState(null);
  if (resource.data !== source) {
    setSource(resource.data);
    setSaved(resource.data);
    setDraft(resource.data ? buildDraft(resource.data) : null);
  }

  // The page is changed when the draft differs from the saved hours.
  const dirty = Boolean(draft && saved) && JSON.stringify(draft) !== JSON.stringify(buildDraft(saved));

  // The checks show after the first refused save and then follow every change, so a message disappears as soon as the problem is fixed.
  const [attempted, setAttempted] = useState(false);
  const weekError = attempted && draft ? validateWeek(draft.week) : '';
  const dayErrors = draft ? draft.week.map((_, index) => (attempted ? validateDay(draft.week, index) : '')) : [];

  // Result message of the last save and the mutation of the save.
  const { notice, show } = useActionNotice();
  const mutation = useAdminMutation();

  // Replace the draft.
  const update = (changes) => setDraft((current) => ({ ...current, ...changes }));
  // Replace the windows of one day.
  const setDayWindows = (dayIndex, windows) =>
    setDraft((current) => ({ ...current, week: current.week.map((day, index) => (index === dayIndex ? { windows } : day)) }));

  // Switch the two booking settings.
  const setAccepting = (value) => update({ accepting: value });
  const setOffers = (value) => update({ offers1on1: value });
  // Add an empty window to a day; a day never holds more than the maximum.
  const addWindow = (dayIndex) => {
    const windows = draft.week[dayIndex].windows;
    if (windows.length >= maxWindows) return;
    setDayWindows(dayIndex, [...windows, { start: '', end: '' }]);
  };
  // Remove one window of a day.
  const removeWindow = (dayIndex, windowIndex) => setDayWindows(dayIndex, draft.week[dayIndex].windows.filter((_, index) => index !== windowIndex));
  // Change the start or the end of one window.
  const changeWindow = (dayIndex, windowIndex, field, value) =>
    setDayWindows(dayIndex, draft.week[dayIndex].windows.map((window, index) => (index === windowIndex ? { ...window, [field]: value } : window)));
  // Copy the first day that has windows to the other six days.
  const copyFirstDayToAll = () => update({ week: applyFirstDayToAll(draft.week) });

  // Check the week and send the hours with one request; the answer replaces the editor, so the page is not changed afterwards.
  const save = async () => {
    if (!draft || mutation.busy) return;
    if (validateWeek(draft.week)) {
      setAttempted(true);
      return;
    }
    const result = await mutation.run(() => saveCoachHours(draft));
    if (!result.ok) return;
    setAttempted(false);
    setSaved(result.value);
    setDraft(buildDraft(result.value));
    show('success', coachHoursText.saved);
  };

  // Sentence of a refusal of the backend: the main sentence, otherwise the messages of the fields joined into one sentence.
  const serverError = mutation.error || Object.values(mutation.fieldErrors).filter(Boolean).join(' ');

  return {
    trainer: saved,
    draft,
    dirty,
    loading: resource.loading,
    error: resource.error,
    reload: resource.reload,
    weekError,
    dayErrors,
    serverError,
    notice,
    saving: mutation.busy,
    setAccepting,
    setOffers,
    addWindow,
    removeWindow,
    changeWindow,
    copyFirstDayToAll,
    save,
  };
}
