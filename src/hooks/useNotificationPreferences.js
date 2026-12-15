// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the loader, the API calls and the texts.
import { useApiResource } from './useApiResource';
import { getNotificationPreferences, updateNotificationPreference } from '../api/memberNotifications.api';
import { notificationsText } from '../data/member/notifications';

// Own the five notification preferences: load them, show a change at once and restore it when the server refuses.
export function useNotificationPreferences() {
  // Request the preferences from the API layer.
  const { data, loading, error, reload } = useApiResource(getNotificationPreferences);
  // Local copy of the preferences, so a switch changes immediately.
  const [preferences, setPreferences] = useState(null);
  // Key of the preference whose request runs, and the message of the last failed save.
  const [busyKey, setBusyKey] = useState(null);
  const [saveError, setSaveError] = useState('');
  // Guards against a second press in the same moment, before the interface has re-rendered.
  const running = useRef(false);

  // An answer of the server replaces the local copy.
  useEffect(() => {
    if (data) setPreferences(data);
  }, [data]);

  // Switch one preference: show the new value, send only that field and restore the old value on failure.
  const toggle = useCallback(
    async (key) => {
      if (!preferences || running.current) return;
      running.current = true;
      const previous = preferences[key];
      setSaveError('');
      setBusyKey(key);
      setPreferences((current) => ({ ...current, [key]: !previous }));
      try {
        const saved = await updateNotificationPreference({ key, value: !previous });
        // The answer of the server decides the final value of this switch.
        setPreferences((current) => ({ ...current, [key]: saved[key] }));
      } catch (failure) {
        if (failure?.name === 'AbortError') return;
        setPreferences((current) => ({ ...current, [key]: previous }));
        setSaveError(notificationsText.preferences.saveError);
      } finally {
        running.current = false;
        setBusyKey(null);
      }
    },
    [preferences],
  );

  // Expose the state and the action.
  return { preferences, loading, error, reload, busyKey, saveError, toggle };
}
