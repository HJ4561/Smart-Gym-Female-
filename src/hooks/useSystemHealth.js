// Import React helpers.
import { useRef, useState } from 'react';
// Import the API call, texts and shared hooks.
import { checkApiHealth } from '../api/adminSettings.api';
import { adminSettingsText } from '../data/admin/settings';
import { useActionNotice } from './useActionNotice';

// Texts of the page.
const { messages } = adminSettingsText;

// Own the health check of the system: the running check and the result message; a healthy answer also reloads the settings.
export function useSystemHealth({ refresh }) {
  // True while the health endpoint is being asked.
  const [checking, setChecking] = useState(false);
  // Result message of the last check.
  const { notice, show } = useActionNotice();
  // Blocks a second check before the next render.
  const runningRef = useRef(false);

  // Ask the health endpoint and report the answer time or the failure.
  const check = async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    setChecking(true);
    try {
      const result = await checkApiHealth();
      if (result.ok) {
        show('success', messages.healthy(result.ms));
        refresh?.();
      } else {
        show('error', messages.unhealthy);
      }
    } finally {
      runningRef.current = false;
      setChecking(false);
    }
  };

  return { checking, notice, check };
}
