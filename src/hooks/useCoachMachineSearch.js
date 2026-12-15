// Import React helpers.
import { useEffect, useState } from 'react';
// Import the API call, the texts and the shared hook.
import { searchCoachMachines } from '../api/coachVideos.api';
import { coachVideosText } from '../data/coach/videos';
import { useDebouncedValue } from './useDebouncedValue';

// Delay of the search and the number of machines that are shown.
const { delayMs, maxResults } = coachVideosText.picker;

// Search the machines for the picker of the video form: the typed text is debounced, the answer is cut to the first results and an answer that arrives late is ignored.
// The first request is not delayed, so the list opens with the first machines before anything is typed.
export function useCoachMachineSearch(query) {
  const term = useDebouncedValue(query.trim(), delayMs);
  // The answer together with the text it belongs to, so the hook knows whether the answer is still current.
  const [state, setState] = useState({ term: null, machines: [], failed: false });

  // Run the request for the settled text and cancel it when the text changes again or the picker closes.
  useEffect(() => {
    const controller = new AbortController();
    searchCoachMachines(term, { signal: controller.signal })
      .then((machines) => {
        if (!controller.signal.aborted) setState({ term, machines: machines.slice(0, maxResults), failed: false });
      })
      .catch((error) => {
        if (controller.signal.aborted || error?.name === 'AbortError') return;
        setState({ term, machines: [], failed: true });
      });
    return () => controller.abort();
  }, [term]);

  // The answer is current only when it belongs to the settled text; the typed text running ahead of it also counts as waiting.
  const current = state.term === term && term === query.trim();
  return { machines: current ? state.machines : [], loading: !current, failed: current && state.failed };
}
