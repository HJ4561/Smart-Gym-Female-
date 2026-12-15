// Import React helpers and the router hook that reads the address.
import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';

// Read the search text that a link carries in the address ("q"), or an empty text.
// A link from the top bar search of the admin area uses it to open a list with the search already filled in.
export function useAddressQuery() {
  const [params] = useSearchParams();
  return params.get('q') ?? '';
}

// Put the search text of the address into a list's own search state whenever the address names a new text.
export function useApplyAddressQuery(addressQuery, applyText) {
  // Keep the latest setter in a reference, so a setter that is created again on every render does not restart the effect.
  const applyRef = useRef(applyText);
  applyRef.current = applyText;
  useEffect(() => {
    if (addressQuery) applyRef.current(addressQuery);
  }, [addressQuery]);
}
