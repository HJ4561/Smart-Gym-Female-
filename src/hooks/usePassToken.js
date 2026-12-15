// Import React helpers.
import { useCallback, useEffect, useRef, useState } from "react";
// Import the pass request.
import { getMemberPass } from "../api/pass.api";

// Seconds after which a new token is requested when the backend does not say otherwise.
export const DEFAULT_REFRESH_SECONDS = 60;
// Seconds a token stays valid when the backend does not say otherwise.
export const DEFAULT_LIFETIME_SECONDS = 120;
// Wait in milliseconds before a failed request is repeated.
export const RETRY_DELAY_MS = 15000;
// Shortest allowed wait in seconds between two refreshes, which also protects the server from a bad refresh value.
export const MIN_REFRESH_SECONDS = 10;
// Text every signed pass token starts with.
const TOKEN_PREFIX = "SGPASS:";

// States of the hook that carry no token.
const IDLE_STATE = {
  status: "idle",
  token: null,
  valid: false,
  passId: "",
  refreshAt: 0,
  refreshMs: 0,
};
const LOADING_STATE = {
  status: "loading",
  token: null,
  valid: false,
  passId: "",
  refreshAt: 0,
  refreshMs: 0,
};
const EXPIRED_STATE = {
  status: "expired",
  token: null,
  valid: false,
  passId: "",
  refreshAt: 0,
  refreshMs: 0,
};
const ERROR_STATE = {
  status: "error",
  token: null,
  valid: false,
  passId: "",
  refreshAt: 0,
  refreshMs: 0,
};
const NO_MEMBERSHIP_STATE = {
  status: "no-membership",
  token: null,
  valid: false,
  passId: "",
  refreshAt: 0,
  refreshMs: 0,
};

// Accept only positive finite numbers; anything else gives the fallback.
const positiveOr = (value, fallback) =>
  typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : fallback;

// Check the answer of the backend and turn it into the values the hook keeps; null means the answer cannot be used.
function readAnswer(answer) {
  if (
    answer === null ||
    typeof answer !== "object" ||
    typeof answer.token !== "string" ||
    !answer.token.startsWith(TOKEN_PREFIX)
  )
    return null;
  const lifetimeSeconds = positiveOr(
    answer.expires_in,
    DEFAULT_LIFETIME_SECONDS,
  );
  // The refresh delay is never shorter than the minimum and never longer than the lifetime of the token.
  const refreshSeconds = Math.min(
    Math.max(
      positiveOr(answer.refresh_in, DEFAULT_REFRESH_SECONDS),
      MIN_REFRESH_SECONDS,
    ),
    lifetimeSeconds,
  );
  return {
    token: answer.token,
    valid: answer.valid === true,
    passId: typeof answer.pass_id === "string" ? answer.pass_id : "",
    lifetimeMs: lifetimeSeconds * 1000,
    refreshMs: refreshSeconds * 1000,
  };
}

// Keep a fresh signed pass token while enabled: it is renewed ahead of its expiry, dropped once it expires and renewed again when the tab returns.
// The token is a secret, so it lives in the state of this hook only.
export function usePassToken({ enabled }) {
  const [state, setState] = useState(LOADING_STATE);
  // Function of the running effect that requests a token at once; the retry button calls it.
  const fetchNowRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      setState(IDLE_STATE);
      return undefined;
    }
    setState(LOADING_STATE);

    // Everything below belongs to this run of the effect and is released by its cleanup.
    let active = true;
    let controller = null;
    let nextFetchTimer = null;
    let expiryTimer = null;
    let hasToken = false;
    let lapsed = false;
    let skippedWhileHidden = false;
    let fetchedAt = 0;

    const stopTimers = () => {
      clearTimeout(nextFetchTimer);
      clearTimeout(expiryTimer);
      nextFetchTimer = null;
      expiryTimer = null;
    };

    // Plan the next request; a newer plan replaces the older one.
    const scheduleFetch = (delayMs) => {
      clearTimeout(nextFetchTimer);
      nextFetchTimer = setTimeout(onFetchTimer, delayMs);
    };

    // A scheduled request is skipped while the tab is hidden; it is made up for when the tab becomes visible.
    function onFetchTimer() {
      nextFetchTimer = null;
      if (document.visibilityState === "hidden") {
        skippedWhileHidden = true;
        return;
      }
      fetchToken();
    }

    // The token passed its lifetime without a newer one: remove it and keep trying.
    function onExpiry() {
      expiryTimer = null;
      hasToken = false;
      lapsed = true;
      setState(EXPIRED_STATE);
      if (controller === null && nextFetchTimer === null)
        scheduleFetch(RETRY_DELAY_MS);
    }

    // Store a usable answer and plan the refresh and the expiry of its token.
    function acceptAnswer(reading) {
      hasToken = true;
      lapsed = false;
      skippedWhileHidden = false;
      fetchedAt = Date.now();
      clearTimeout(expiryTimer);
      // The refresh time lets the card show a live countdown to the next token.
      setState({
        status: "ready",
        token: reading.token,
        valid: reading.valid,
        passId: reading.passId,
        refreshAt: fetchedAt + reading.refreshMs,
        refreshMs: reading.refreshMs,
      });
      scheduleFetch(reading.refreshMs);
      expiryTimer = setTimeout(onExpiry, reading.lifetimeMs);
    }

    // Handle a failed request.
    function rejectAnswer(error) {
      // Without a membership there is no pass; stop everything.
      if (error?.status === 404) {
        stopTimers();
        hasToken = false;
        lapsed = false;
        skippedWhileHidden = false;
        setState(NO_MEMBERSHIP_STATE);
        return;
      }
      // A token that is still within its lifetime keeps being shown; otherwise the card reports the problem.
      if (!hasToken) setState(lapsed ? EXPIRED_STATE : ERROR_STATE);
      scheduleFetch(RETRY_DELAY_MS);
    }

    // Request a new token; only one request runs at a time.
    function fetchToken() {
      if (!active || controller !== null) return;
      clearTimeout(nextFetchTimer);
      nextFetchTimer = null;
      skippedWhileHidden = false;
      const current = new AbortController();
      controller = current;
      getMemberPass({ signal: current.signal })
        .then((answer) => {
          // A cancelled request must not change anything.
          if (!active || current.signal.aborted) return;
          controller = null;
          const reading = readAnswer(answer);
          if (reading) acceptAnswer(reading);
          else rejectAnswer(null);
        })
        .catch((error) => {
          if (!active || current.signal.aborted || error?.name === "AbortError")
            return;
          controller = null;
          rejectAnswer(error);
        });
    }

    // When the tab returns, renew the token at once if it is missing, old or was skipped while hidden.
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") return;
      const isOld = Date.now() - fetchedAt > MIN_REFRESH_SECONDS * 1000;
      if (skippedWhileHidden || !hasToken || isOld) fetchToken();
    };

    fetchNowRef.current = fetchToken;
    document.addEventListener("visibilitychange", onVisibilityChange);
    fetchToken();

    // Cancel the running request and release every timer and listener.
    return () => {
      active = false;
      controller?.abort();
      controller = null;
      stopTimers();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      fetchNowRef.current = null;
    };
  }, [enabled]);

  // Ask for a new token immediately, for example after the connection came back.
  const retry = useCallback(() => {
    fetchNowRef.current?.();
  }, []);

  // A disabled hook always reports the idle state, whatever an earlier run left behind.
  const current = enabled ? state : IDLE_STATE;
  return {
    status: current.status,
    token: current.token,
    valid: current.valid,
    passId: current.passId,
    refreshAt: current.refreshAt,
    refreshMs: current.refreshMs,
    retry,
  };
}
