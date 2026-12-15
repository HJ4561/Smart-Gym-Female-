// Import React helpers and the router hook that reads the address.
import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';

// Connect a lookup desk to the address of the page: a link can carry the Iqama number ("iqama") or the pass ("pass") of the member to find.
// The linked member is looked up when the page opens and again whenever the address names another member; clearing the desk also removes the member from the address.
// The returned text is what the search field of the desk should show for the linked member.
export function useLookupFromAddress(lookup) {
  // Read the linked values from the address.
  const [params, setParams] = useSearchParams();
  const linkedIqama = params.get('iqama');
  const linkedPass = params.get('pass');
  const linkedText = linkedIqama || linkedPass || '';
  // Keep the latest lookup function in a reference, so a lookup function that is created again does not start another lookup.
  const runLookupRef = useRef(lookup.lookup);
  runLookupRef.current = lookup.lookup;
  // Remember which linked value was looked up last, so the same value is not looked up twice in a row.
  const startedForRef = useRef('');
  useEffect(() => {
    if (!linkedText) {
      startedForRef.current = '';
      return undefined;
    }
    if (startedForRef.current === linkedText) return undefined;
    startedForRef.current = linkedText;
    runLookupRef.current(linkedText, linkedIqama ? 'iqama' : 'pass');
    // When the effect is torn down (for example while the page is rebuilt), allow the lookup to start again.
    return () => {
      startedForRef.current = '';
    };
    // The kind of the linked value follows from the text, so only the text decides when to look up again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkedText]);

  // Clear the desk and drop the linked member from the address, so the desk is empty again.
  const clear = () => {
    lookup.clear();
    if (linkedText) setParams({}, { replace: true });
  };

  return { clear, linkedText };
}
