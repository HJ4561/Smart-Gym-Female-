// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the API calls and the models that shape their answers.
import { getMyMembership } from '../api/memberMembership.api';
import { getPlans } from '../api/plans.api';
import { getMemberFacilities } from '../api/memberFacilities.api';
import { buildMembership, buildRenewalPlans } from '../utils/buildMembershipModel';
import { buildFacilityAddons } from '../utils/buildFacilityAddonModel';

// State of a page that is still loading its three requests.
const LOADING_STATE = {
  loading: true,
  error: null,
  membership: null,
  plans: [],
  plansFailed: false,
  facilities: [],
  facilitiesFailed: false,
};

// Load everything the Membership page shows with three requests that run at the same time.
// A 404 on the membership means that the member has no membership and is not an error; any other failure of it is an error of the whole page.
// A failed plans request or a failed facilities request only hides its own card.
export function useMembershipPage() {
  // Everything the page shows, kept together so the values always change at the same time.
  const [state, setState] = useState(LOADING_STATE);
  // Counter that grows to run the three requests again.
  const [attempt, setAttempt] = useState(0);
  // Controllers of the single reloads of the plans and of the facilities; each reload only replaces an older reload of the same kind.
  const plansControllerRef = useRef(null);
  const facilitiesControllerRef = useRef(null);

  // Run the three requests when the page opens and whenever the retry button is pressed.
  useEffect(() => {
    // Cancel the requests when the page closes or a newer run starts.
    const controller = new AbortController();
    setState(LOADING_STATE);
    Promise.allSettled([
      getMyMembership({ signal: controller.signal }),
      getPlans({ signal: controller.signal }),
      getMemberFacilities({ signal: controller.signal }),
    ]).then(([membershipResult, plansResult, facilitiesResult]) => {
      // A cancelled run must never touch the state.
      if (controller.signal.aborted) return;
      // A failed membership request ends the page, unless it only says that there is no membership.
      if (membershipResult.status === 'rejected' && membershipResult.reason?.status !== 404) {
        setState({ ...LOADING_STATE, loading: false, error: membershipResult.reason });
        return;
      }
      setState({
        loading: false,
        error: null,
        // Without a membership there is nothing to show but the invitation to choose a plan.
        membership: membershipResult.status === 'fulfilled' ? buildMembership(membershipResult.value) : null,
        plans: plansResult.status === 'fulfilled' ? buildRenewalPlans(plansResult.value) : [],
        plansFailed: plansResult.status === 'rejected',
        facilities: facilitiesResult.status === 'fulfilled' ? buildFacilityAddons(facilitiesResult.value) : [],
        facilitiesFailed: facilitiesResult.status === 'rejected',
      });
    });
    return () => controller.abort();
  }, [attempt]);

  // Cancel the single reloads when the page closes.
  useEffect(
    () => () => {
      plansControllerRef.current?.abort();
      facilitiesControllerRef.current?.abort();
    },
    [],
  );

  // Start the whole page again from the loading state.
  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  // Load only the plans again, for the retry button of the renewal card.
  const retryPlans = useCallback(() => {
    plansControllerRef.current?.abort();
    const controller = new AbortController();
    plansControllerRef.current = controller;
    getPlans({ signal: controller.signal })
      .then((list) => {
        if (controller.signal.aborted) return;
        setState((current) => ({ ...current, plans: buildRenewalPlans(list), plansFailed: false }));
      })
      .catch((error) => {
        // A cancelled request is ignored; any other failure keeps the card hidden.
        if (controller.signal.aborted || error?.name === 'AbortError') return;
        setState((current) => ({ ...current, plansFailed: true }));
      });
  }, []);

  // Load only the facilities again, for the retry button of the add-on card.
  const retryFacilities = useCallback(() => {
    facilitiesControllerRef.current?.abort();
    const controller = new AbortController();
    facilitiesControllerRef.current = controller;
    getMemberFacilities({ signal: controller.signal })
      .then((list) => {
        if (controller.signal.aborted) return;
        setState((current) => ({ ...current, facilities: buildFacilityAddons(list), facilitiesFailed: false }));
      })
      .catch((error) => {
        // A cancelled request is ignored; any other failure keeps the card hidden.
        if (controller.signal.aborted || error?.name === 'AbortError') return;
        setState((current) => ({ ...current, facilitiesFailed: true }));
      });
  }, []);

  return { ...state, retry, retryPlans, retryFacilities };
}
