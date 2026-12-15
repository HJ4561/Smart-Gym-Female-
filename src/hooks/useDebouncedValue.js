// Import React helpers.
import { useEffect, useState } from 'react';

// Return a value that follows the given value after it has stayed unchanged for the delay.
export function useDebouncedValue(value, delay) {
  // The value that is handed out; it starts equal to the input so the first request is not delayed.
  const [debounced, setDebounced] = useState(value);

  // Restart the timer on every change and cancel it when the value changes again or the component unmounts.
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
