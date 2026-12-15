// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the API call, the error type and the texts.
import { claimMilestone } from '../api/attendance.api';
import { ApiError } from '../api/httpClient';
import { attendanceText } from '../data/member/attendance';

// Own the claim buttons of the milestones: the milestone that is being claimed, the reward codes and the errors, each kept per milestone.
export function useMilestoneClaim({ onClaimed } = {}) {
  // Identifier of the milestone that is being claimed, or null.
  const [claimingId, setClaimingId] = useState(null);
  // Error texts and reward codes keyed by milestone identifier.
  const [errors, setErrors] = useState({});
  const [codes, setCodes] = useState({});
  // Identifiers with a request in flight, so a second press of the same button is ignored.
  const runningRef = useRef(new Set());
  // Latest callback, so the claim does not have to change when the page re-renders.
  const onClaimedRef = useRef(onClaimed);

  // Keep the callback reference current.
  useEffect(() => {
    onClaimedRef.current = onClaimed;
  }, [onClaimed]);

  // Claim the reward of one milestone.
  const claim = useCallback(async (id) => {
    if (runningRef.current.has(id)) return;
    runningRef.current.add(id);
    setClaimingId(id);
    setErrors((current) => ({ ...current, [id]: '' }));
    try {
      const { rewardCode } = await claimMilestone(id);
      setCodes((current) => ({ ...current, [id]: rewardCode }));
      onClaimedRef.current?.();
    } catch (error) {
      const message = error instanceof ApiError && error.detail ? error.detail : attendanceText.achievements.claimError;
      setErrors((current) => ({ ...current, [id]: message }));
    } finally {
      runningRef.current.delete(id);
      setClaimingId((current) => (current === id ? null : current));
    }
  }, []);

  // Expose the state and the action.
  return { claim, claimingId, errors, codes };
}
