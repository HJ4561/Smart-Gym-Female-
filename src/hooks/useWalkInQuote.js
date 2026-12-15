// Import React helpers and the API call.
import { useEffect, useState } from 'react';
import { getWalkInQuote } from '../api/deskWalkIn.api';

// Delay in milliseconds between the last change of the choices and the request, so ticking several facilities sends one request.
const QUOTE_DELAY = 300;

// Read the reason the backend gives for refusing a price request: its message, or the first message of a field; an empty text when there is none.
function readRefusal(error) {
  if (typeof error?.detail === 'string' && error.detail) return error.detail;
  const first = Object.values(error?.fieldErrors ?? {})
    .flat()
    .find((message) => typeof message === 'string' && message);
  return first ?? '';
}

// Ask the backend for the amount to collect whenever the plan, the length or the facilities change.
// Without a plan nothing is requested; a failed request leaves an error flag and no amount.
export function useWalkInQuote({ planId, months, facilityIds }) {
  const [state, setState] = useState({ amount: null, loading: false, error: false, message: '' });
  // Facilities are compared by value, so a new array with the same identifiers does not send a new request.
  const facilitiesKey = [...facilityIds].sort((a, b) => a - b).join(',');

  useEffect(() => {
    if (!planId) {
      setState({ amount: null, loading: false, error: false, message: '' });
      return undefined;
    }
    const controller = new AbortController();
    setState((current) => ({ ...current, loading: true, error: false, message: '' }));
    const timer = setTimeout(() => {
      getWalkInQuote({ planId, months, facilityIds: facilitiesKey ? facilitiesKey.split(',').map(Number) : [], signal: controller.signal })
        .then((quote) => setState({ amount: quote.amount, loading: false, error: quote.amount === null, message: '' }))
        .catch((error) => {
          // A cancelled request is replaced by a newer one.
          if (error?.name === 'AbortError') return;
          setState({ amount: null, loading: false, error: true, message: readRefusal(error) });
        });
    }, QUOTE_DELAY);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [planId, months, facilitiesKey]);

  return state;
}
