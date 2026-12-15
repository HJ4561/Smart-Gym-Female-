// Import React helpers.
import { useCallback, useEffect, useRef, useState } from "react";
// Import the API call, the model builder and the texts.
import { getMyReferral } from "../api/referral.api";
import { buildReferral } from "../utils/buildReferralModel";
import { profileText } from "../data/member/profile";

// Time during which the copy button reads "Copied", in milliseconds.
const COPIED_MS = 2000;

// Load the referral of the member once and own the copy, copy link and share actions of its card.
// status is loading, ready or hidden; any failure, such as the refusal for a staff account, hides the card silently.
export function useReferral() {
  // Hold the status and the referral together so they always change at the same time.
  const [state, setState] = useState({ status: "loading", referral: null });
  // True for two seconds after the code or the link was copied.
  const [copied, setCopied] = useState(false);
  // Timer that ends the copied state, kept so it can be cleared.
  const timerRef = useRef(null);

  // Load the referral on mount and cancel the request when the card closes.
  useEffect(() => {
    const controller = new AbortController();
    getMyReferral({ signal: controller.signal })
      .then((raw) => {
        const referral = buildReferral(raw, window.location.origin);
        setState(
          referral
            ? { status: "ready", referral }
            : { status: "hidden", referral: null },
        );
      })
      .catch((error) => {
        if (error?.name === "AbortError") return;
        setState({ status: "hidden", referral: null });
      });
    return () => {
      controller.abort();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Write a text to the clipboard and show the copied state for two seconds; a blocked clipboard simply does nothing.
  const copyText = useCallback(async (text) => {
    if (!text) return false;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return false;
    }
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), COPIED_MS);
    return true;
  }, []);

  // Copy the referral code of the member.
  const copy = useCallback(
    () => copyText(state.referral?.code),
    [copyText, state.referral],
  );

  // Copy the invitation link of the member.
  const copyLink = useCallback(
    () => copyText(state.referral?.link),
    [copyText, state.referral],
  );

  // Share the invitation with the share sheet of the device when there is one, otherwise copy the code.
  const share = useCallback(async () => {
    const referral = state.referral;
    if (!referral) return;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          text: profileText.referral.shareMessage(referral.code, referral.link),
        });
      } catch {
        // A dismissed share sheet is not an error.
      }
      return;
    }
    await copy();
  }, [state.referral, copy]);

  return {
    status: state.status,
    referral: state.referral,
    copied,
    copy,
    copyLink,
    share,
  };
}
