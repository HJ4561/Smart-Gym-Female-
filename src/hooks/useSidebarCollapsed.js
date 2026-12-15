// Import React helpers.
import { useCallback, useState } from 'react';

// Read the stored choice; a blocked or empty storage simply means the sidebar starts expanded.
function readStoredChoice(storageKey) {
  try {
    return window.localStorage.getItem(storageKey) === 'true';
  } catch {
    return false;
  }
}

// Keep whether the desktop sidebar is collapsed and remember the choice of the visitor in the browser.
export function useSidebarCollapsed(storageKey) {
  // Start from the stored choice.
  const [collapsed, setCollapsed] = useState(() => readStoredChoice(storageKey));

  // Flip the choice and store it; a storage failure never blocks the change itself.
  const toggle = useCallback(() => {
    setCollapsed((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(storageKey, String(next));
      } catch {
        // The choice then lasts only until the page is reloaded.
      }
      return next;
    });
  }, [storageKey]);

  // Hand the state and the switch to the layout.
  return { collapsed, toggle };
}
