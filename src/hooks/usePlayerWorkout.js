// Import React helpers and the router helper.
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
// Import the API calls, the error type, the texts and the route constants.
import { getActiveWorkout, startWorkout } from "../api/workouts.api";
import { ApiError } from "../api/httpClient";
import { playerText } from "../data/member/player";
import { MEMBER_ROUTES } from "../constants/routes";
import { t as tr } from '../i18n/translate';

// Longest workout name sent to the backend.
const MAX_NAME_LENGTH = 100;

// Own the workout actions of the player: whether a workout is already in progress and the start of a new one named after the course.
// A started workout opens the Machine Guide, where the sets are logged.
export function usePlayerWorkout(courseTitle) {
  // Router function used to open the Machine Guide after a start.
  const navigate = useNavigate();
  // Whether the check for a workout in progress has finished, and whether one exists.
  const [checked, setChecked] = useState(false);
  const [hasActive, setHasActive] = useState(false);
  // True while a start request runs, and the message of the last failed start.
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // Guard against a second press before the interface has re-rendered.
  const busyRef = useRef(false);

  // Look for a workout in progress; a failed check counts as "none", so the member can still start one.
  useEffect(() => {
    const controller = new AbortController();
    getActiveWorkout({ signal: controller.signal })
      .then((workout) => {
        setHasActive(workout !== null);
        setChecked(true);
      })
      .catch((failure) => {
        if (failure?.name === "AbortError") return;
        setChecked(true);
      });
    return () => controller.abort();
  }, []);

  // Start a workout named after the course and open the Machine Guide; a second press while the request runs is ignored.
  const start = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError("");
    try {
      const workout = await startWorkout(courseTitle.slice(0, MAX_NAME_LENGTH));
      if (!workout) throw new Error(tr("The workout could not be read."));
      navigate(MEMBER_ROUTES.MACHINE_GUIDE);
    } catch (failure) {
      setError(
        failure instanceof ApiError && failure.detail
          ? failure.detail
          : playerText.hero.startError,
      );
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [courseTitle, navigate]);

  // Expose the state and the action.
  return { checked, hasActive, busy, error, start };
}
